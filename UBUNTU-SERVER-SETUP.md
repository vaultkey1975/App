# Ubuntu Server Setup Guide

Complete guide to deploy the Truth Verification App on Ubuntu Server for public access.

## Prerequisites

- Ubuntu Server 20.04 LTS or newer
- Root or sudo access
- A domain name (optional, but recommended)
- At least 1GB RAM

## Quick Setup (5 Steps)

### 1. Update System & Install Node.js

```bash
# Update package list
sudo apt update && sudo apt upgrade -y

# Install Node.js 20.x (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x

# Install build tools
sudo apt install -y build-essential git
```

### 2. Clone & Setup Application

```bash
# Navigate to web directory
cd /var/www

# Clone your repository (or upload files)
sudo git clone <your-repo-url> truth-app
cd truth-app

# Set proper ownership
sudo chown -R $USER:$USER /var/www/truth-app

# Install dependencies
npm install --production

# Setup environment variables
cp .env.example .env
nano .env
```

**Configure your .env file:**
```env
PORT=3001
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=your_actual_api_key_here
SEARCH_API_KEY=your_google_api_key_here
SEARCH_ENGINE_ID=your_search_engine_id_here
```

Save and exit (Ctrl+X, Y, Enter)

### 3. Install & Configure PM2 (Process Manager)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start the app with PM2
pm2 start server.js --name truth-app

# Save PM2 configuration
pm2 save

# Setup PM2 to start on system boot
pm2 startup
# Follow the command shown in output (usually starts with 'sudo env...')

# Check status
pm2 status
pm2 logs truth-app
```

**PM2 Commands Reference:**
```bash
pm2 restart truth-app    # Restart the app
pm2 stop truth-app       # Stop the app
pm2 logs truth-app       # View logs
pm2 status              # Check status
pm2 monit               # Monitor resources
```

### 4. Install & Configure Nginx (Reverse Proxy)

```bash
# Install Nginx
sudo apt install -y nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/truth-app
```

**For HTTP (testing):**
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;  # Replace with your domain or IP

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Enable the site:**
```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/truth-app /etc/nginx/sites-enabled/

# Remove default site (optional)
sudo rm /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

### 5. Configure Firewall

```bash
# Install UFW (if not already installed)
sudo apt install -y ufw

# Allow SSH (IMPORTANT - do this first!)
sudo ufw allow ssh
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 'Nginx Full'

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

## Testing Your Setup

### 1. Test Local Connection
```bash
curl http://localhost:3001/api/health
```

Should return:
```json
{"status":"ok","aiProvider":"anthropic","hasAIKey":true,"hasSearchKey":true}
```

### 2. Test External Connection
Open browser and visit:
- `http://your-server-ip` or
- `http://your-domain.com`

You should see the Truth Verification App!

## SSL/HTTPS Setup (Recommended)

### Using Let's Encrypt (Free SSL)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate (replace with your domain)
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Follow prompts:
# - Enter email address
# - Agree to terms
# - Choose to redirect HTTP to HTTPS (option 2)

# Certbot will automatically configure Nginx for HTTPS
```

**Auto-renewal test:**
```bash
sudo certbot renew --dry-run
```

Certificates auto-renew every 90 days.

## Advanced Configuration

### Environment Variables for Production

Edit `/var/www/truth-app/.env`:

```env
# Production settings
NODE_ENV=production
PORT=3001

# AI Configuration
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-your-real-key-here

# Search Configuration
SEARCH_API_KEY=your-google-key-here
SEARCH_ENGINE_ID=your-engine-id-here

# Optional: Rate limiting, logging, etc.
```

### Nginx with HTTPS (Manual Configuration)

If you need to configure HTTPS manually:

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
}
```

### Log Rotation

Create `/etc/logrotate.d/truth-app`:

```bash
sudo nano /etc/logrotate.d/truth-app
```

```
/home/$USER/.pm2/logs/*.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    notifempty
    create 0640 $USER $USER
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}
```

## Monitoring & Maintenance

### Check Application Status
```bash
pm2 status
pm2 logs truth-app --lines 50
```

### Check Nginx Status
```bash
sudo systemctl status nginx
sudo nginx -t  # Test configuration
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Check System Resources
```bash
pm2 monit           # PM2 monitoring
htop                # System resources (install: sudo apt install htop)
df -h               # Disk usage
free -h             # Memory usage
```

### Restart Services
```bash
pm2 restart truth-app
sudo systemctl restart nginx
```

## Updating the Application

```bash
cd /var/www/truth-app

# Pull latest changes
git pull origin main

# Install any new dependencies
npm install --production

# Restart the app
pm2 restart truth-app

# Clear PM2 logs if needed
pm2 flush
```

## Troubleshooting

### App won't start
```bash
# Check logs
pm2 logs truth-app

# Check if port is in use
sudo lsof -i :3001

# Restart app
pm2 restart truth-app
```

### Can't access from browser
```bash
# Check if Nginx is running
sudo systemctl status nginx

# Check firewall
sudo ufw status

# Test local connection
curl http://localhost:3001/api/health

# Check Nginx error logs
sudo tail -f /var/log/nginx/error.log
```

### SSL Certificate Issues
```bash
# Check certificate status
sudo certbot certificates

# Renew manually
sudo certbot renew

# Test renewal
sudo certbot renew --dry-run
```

### High Memory Usage
```bash
# Check PM2 status
pm2 monit

# Restart app to clear memory
pm2 restart truth-app

# Check system resources
free -h
```

### API Keys Not Working
```bash
# Verify .env file
cat /var/www/truth-app/.env

# Check app logs for API errors
pm2 logs truth-app --lines 100

# Restart after changing .env
pm2 restart truth-app
```

## Security Best Practices

### 1. Keep System Updated
```bash
sudo apt update && sudo apt upgrade -y
sudo apt autoremove -y
```

### 2. Secure SSH
Edit `/etc/ssh/sshd_config`:
```bash
# Disable root login
PermitRootLogin no

# Use key-based authentication
PasswordAuthentication no

# Restart SSH
sudo systemctl restart ssh
```

### 3. Fail2Ban (Prevent brute force)
```bash
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 4. Regular Backups
```bash
# Backup application
tar -czf truth-app-backup-$(date +%Y%m%d).tar.gz /var/www/truth-app

# Backup .env file separately (contains secrets)
cp /var/www/truth-app/.env ~/truth-app-env-backup.txt
```

### 5. Environment File Permissions
```bash
chmod 600 /var/www/truth-app/.env
```

## Performance Optimization

### Enable Nginx Caching
Add to Nginx configuration:
```nginx
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### Enable Gzip Compression
Add to `/etc/nginx/nginx.conf`:
```nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/json;
```

### PM2 Cluster Mode
For multiple CPU cores:
```bash
pm2 delete truth-app
pm2 start server.js -i max --name truth-app
pm2 save
```

## Cost Considerations

### Monthly Costs (Estimated)

**Server Hosting:**
- DigitalOcean Droplet: $6/month (1GB RAM)
- AWS EC2 t2.micro: $8-10/month
- Linode: $5/month (1GB RAM)
- Hetzner: $4/month (2GB RAM)

**API Costs (per 1000 verifications):**
- Anthropic Claude: ~$3
- OpenAI GPT-4: ~$10-20
- Google Custom Search: Free (100/day) or $5/1000 queries

**Domain Name:**
- $10-15/year (.com domain)

**SSL Certificate:**
- FREE with Let's Encrypt

**Total:** ~$10-20/month for moderate usage

## Monitoring & Alerts

### Setup Basic Monitoring
```bash
# Install monitoring tools
sudo apt install -y netdata

# Access monitoring dashboard
http://your-server-ip:19999
```

### Email Alerts for Downtime
Consider services like:
- UptimeRobot (free tier available)
- Pingdom
- StatusCake

## Next Steps

1. Test thoroughly before going public
2. Set up monitoring
3. Configure automatic backups
4. Document your specific setup
5. Consider adding analytics
6. Set API usage limits to control costs

## Support

For issues specific to:
- **Application bugs**: Check application logs with `pm2 logs`
- **Server issues**: Check system logs with `sudo journalctl -xe`
- **Nginx issues**: Check `/var/log/nginx/error.log`

## Quick Reference Commands

```bash
# Application Management
pm2 status                    # Check app status
pm2 restart truth-app        # Restart app
pm2 logs truth-app           # View logs
pm2 monit                    # Monitor resources

# Nginx Management
sudo systemctl status nginx   # Check Nginx status
sudo nginx -t                 # Test configuration
sudo systemctl restart nginx  # Restart Nginx

# System Management
sudo ufw status              # Check firewall
sudo systemctl status        # Check all services
htop                         # Monitor system resources

# Updates
cd /var/www/truth-app && git pull && npm install && pm2 restart truth-app
```

---

**You're all set!** Your Truth Verification App should now be accessible to the public at your domain or server IP.
