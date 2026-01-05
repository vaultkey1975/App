#!/bin/bash

###############################################################################
# Truth Verification App - Ubuntu Server Deployment Script
# This script automates the deployment process on Ubuntu Server
###############################################################################

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="truth-app"
APP_DIR="/var/www/truth-app"
NGINX_AVAILABLE="/etc/nginx/sites-available/$APP_NAME"
NGINX_ENABLED="/etc/nginx/sites-enabled/$APP_NAME"
SERVICE_FILE="/etc/systemd/system/$APP_NAME.service"

###############################################################################
# Helper Functions
###############################################################################

print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

check_root() {
    if [[ $EUID -ne 0 ]]; then
        print_error "This script must be run as root or with sudo"
        exit 1
    fi
}

###############################################################################
# Installation Steps
###############################################################################

install_nodejs() {
    print_header "Installing Node.js 20.x LTS"

    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        print_info "Node.js is already installed: $NODE_VERSION"
        read -p "Do you want to reinstall? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            return
        fi
    fi

    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
    apt-get install -y build-essential git

    print_success "Node.js $(node --version) installed"
    print_success "npm $(npm --version) installed"
}

setup_application() {
    print_header "Setting up Application"

    if [ ! -d "$APP_DIR" ]; then
        print_error "Application directory not found: $APP_DIR"
        print_info "Please clone your repository to $APP_DIR first"
        print_info "Example: git clone <repo-url> $APP_DIR"
        exit 1
    fi

    cd "$APP_DIR"

    # Install dependencies
    print_info "Installing dependencies..."
    npm install --production
    print_success "Dependencies installed"

    # Setup .env file
    if [ ! -f ".env" ]; then
        if [ -f ".env.example" ]; then
            cp .env.example .env
            print_warning ".env file created from .env.example"
            print_warning "IMPORTANT: Edit .env file and add your API keys!"
            print_info "Run: nano $APP_DIR/.env"
        else
            print_error ".env.example not found"
        fi
    else
        print_success ".env file already exists"
    fi

    # Set permissions
    chown -R www-data:www-data "$APP_DIR"
    chmod 600 "$APP_DIR/.env" 2>/dev/null || true

    print_success "Application setup complete"
}

install_pm2() {
    print_header "Installing PM2 Process Manager"

    read -p "Do you want to use PM2? (Y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Nn]$ ]]; then
        print_info "Skipping PM2 installation"
        return
    fi

    npm install -g pm2

    # Start application with PM2
    sudo -u www-data pm2 start "$APP_DIR/server.js" --name "$APP_NAME" || true
    sudo -u www-data pm2 save

    # Setup PM2 startup script
    env PATH=$PATH:/usr/bin pm2 startup systemd -u www-data --hp /var/www

    print_success "PM2 installed and configured"
    print_info "Useful PM2 commands:"
    print_info "  pm2 status"
    print_info "  pm2 logs $APP_NAME"
    print_info "  pm2 restart $APP_NAME"
}

setup_systemd() {
    print_header "Setting up Systemd Service"

    read -p "Do you want to use systemd service? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_info "Skipping systemd setup"
        return
    fi

    if [ -f "truth-app.service" ]; then
        cp "truth-app.service" "$SERVICE_FILE"
        systemctl daemon-reload
        systemctl enable "$APP_NAME"
        systemctl start "$APP_NAME"

        print_success "Systemd service installed and started"
        print_info "Service commands:"
        print_info "  sudo systemctl status $APP_NAME"
        print_info "  sudo systemctl restart $APP_NAME"
        print_info "  sudo journalctl -u $APP_NAME -f"
    else
        print_error "truth-app.service file not found"
    fi
}

install_nginx() {
    print_header "Installing Nginx"

    if command -v nginx &> /dev/null; then
        print_info "Nginx is already installed"
    else
        apt-get install -y nginx
        print_success "Nginx installed"
    fi

    systemctl enable nginx
    systemctl start nginx
}

configure_nginx() {
    print_header "Configuring Nginx"

    # Ask for domain name
    print_info "Enter your domain name (or server IP address):"
    read -p "Domain: " DOMAIN

    if [ -z "$DOMAIN" ]; then
        print_error "Domain name is required"
        return
    fi

    # Create nginx config
    if [ -f "nginx-config.conf" ]; then
        # Replace placeholder with actual domain
        sed "s/your-domain.com/$DOMAIN/g" nginx-config.conf > "$NGINX_AVAILABLE"

        # Enable site
        ln -sf "$NGINX_AVAILABLE" "$NGINX_ENABLED"

        # Remove default site
        rm -f /etc/nginx/sites-enabled/default

        # Test configuration
        if nginx -t; then
            systemctl restart nginx
            print_success "Nginx configured for domain: $DOMAIN"
        else
            print_error "Nginx configuration test failed"
            return 1
        fi
    else
        print_error "nginx-config.conf not found"
    fi
}

setup_ssl() {
    print_header "Setting up SSL with Let's Encrypt"

    read -p "Do you want to setup free SSL certificate? (Y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Nn]$ ]]; then
        print_info "Skipping SSL setup"
        print_warning "Your site will only be accessible via HTTP"
        return
    fi

    # Install certbot
    apt-get install -y certbot python3-certbot-nginx

    print_info "Enter your email for SSL certificate notifications:"
    read -p "Email: " EMAIL

    print_info "Enter your domain (same as used for Nginx):"
    read -p "Domain: " DOMAIN

    if [ -z "$EMAIL" ] || [ -z "$DOMAIN" ]; then
        print_error "Email and domain are required"
        return
    fi

    # Get certificate
    certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos --email "$EMAIL" --redirect

    if [ $? -eq 0 ]; then
        print_success "SSL certificate installed successfully"
        print_success "Your site is now accessible via HTTPS"
        print_info "Certificate will auto-renew every 90 days"
    else
        print_error "SSL certificate installation failed"
        print_warning "Make sure your domain points to this server's IP"
    fi
}

configure_firewall() {
    print_header "Configuring Firewall (UFW)"

    read -p "Do you want to configure firewall? (Y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Nn]$ ]]; then
        print_info "Skipping firewall configuration"
        return
    fi

    apt-get install -y ufw

    # Allow SSH first (important!)
    print_warning "Allowing SSH to prevent lockout..."
    ufw allow ssh
    ufw allow 22/tcp

    # Allow HTTP and HTTPS
    ufw allow 'Nginx Full'

    # Enable firewall
    print_warning "Enabling firewall..."
    echo "y" | ufw enable

    print_success "Firewall configured"
    ufw status
}

test_installation() {
    print_header "Testing Installation"

    # Test if app is running
    print_info "Testing application health..."
    sleep 3

    RESPONSE=$(curl -s http://localhost:3001/api/health || echo "failed")

    if [[ $RESPONSE == *"ok"* ]]; then
        print_success "Application is running correctly"
        echo "$RESPONSE"
    else
        print_error "Application is not responding correctly"
        print_info "Check logs with: pm2 logs $APP_NAME"
    fi

    # Test Nginx
    print_info "Testing Nginx configuration..."
    if nginx -t &> /dev/null; then
        print_success "Nginx configuration is valid"
    else
        print_error "Nginx configuration has errors"
    fi
}

print_summary() {
    print_header "Deployment Summary"

    echo -e "${GREEN}✓ Installation Complete!${NC}\n"

    print_info "Application Directory: $APP_DIR"
    print_info "Nginx Configuration: $NGINX_AVAILABLE"

    echo -e "\n${YELLOW}Next Steps:${NC}"
    echo "1. Edit .env file with your API keys:"
    echo "   nano $APP_DIR/.env"
    echo ""
    echo "2. Restart the application:"
    echo "   pm2 restart $APP_NAME"
    echo "   OR"
    echo "   sudo systemctl restart $APP_NAME"
    echo ""
    echo "3. Access your application:"
    echo "   http://your-domain-or-ip"
    echo ""
    echo "4. Monitor logs:"
    echo "   pm2 logs $APP_NAME"
    echo "   OR"
    echo "   sudo journalctl -u $APP_NAME -f"
    echo ""

    print_info "Useful commands:"
    echo "  pm2 status              - Check application status"
    echo "  pm2 restart $APP_NAME   - Restart application"
    echo "  sudo nginx -t           - Test Nginx configuration"
    echo "  sudo ufw status         - Check firewall status"
    echo ""
}

###############################################################################
# Main Installation Flow
###############################################################################

main() {
    print_header "Truth Verification App - Ubuntu Deployment"

    # Check if running as root
    check_root

    # Update system
    print_header "Updating System"
    apt-get update
    print_success "System updated"

    # Installation steps
    install_nodejs
    setup_application

    # Choose process manager
    echo -e "\n${YELLOW}Choose process manager:${NC}"
    echo "1. PM2 (recommended)"
    echo "2. Systemd"
    echo "3. Both"
    read -p "Choice (1-3): " -n 1 -r PROCESS_MANAGER
    echo

    case $PROCESS_MANAGER in
        1)
            install_pm2
            ;;
        2)
            setup_systemd
            ;;
        3)
            install_pm2
            setup_systemd
            ;;
        *)
            print_warning "Invalid choice, installing PM2 by default"
            install_pm2
            ;;
    esac

    # Web server setup
    install_nginx
    configure_nginx
    setup_ssl

    # Security
    configure_firewall

    # Test
    test_installation

    # Summary
    print_summary

    print_success "Deployment complete! 🎉"
}

# Run main function
main "$@"
