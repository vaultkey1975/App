# Quick Start - Ubuntu Server Deployment

Get your Truth Verification App running on Ubuntu Server in 10 minutes!

## Prerequisites

- Fresh Ubuntu Server 20.04+
- Root/sudo access
- Domain name (optional)
- API keys (Anthropic/OpenAI, Google Search)

## Method 1: Automated Deployment (Recommended)

### Single Command Install

```bash
# Clone your repository
cd /var/www
sudo git clone <your-repo-url> truth-app
cd truth-app

# Run deployment script
sudo ./deploy.sh
```

The script will:
1. Install Node.js
2. Install dependencies
3. Setup PM2 or systemd
4. Configure Nginx
5. Setup SSL (optional)
6. Configure firewall

**Time: ~5-10 minutes**

## Method 2: Manual Installation

### Quick Commands

```bash
# 1. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs build-essential git

# 2. Setup app
cd /var/www
sudo git clone <your-repo-url> truth-app
cd truth-app
npm install --production
cp .env.example .env
nano .env  # Add your API keys

# 3. Install PM2
sudo npm install -g pm2
pm2 start server.js --name truth-app
pm2 save
pm2 startup

# 4. Install Nginx
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/truth-app
# Paste nginx config from nginx-config.conf
sudo ln -s /etc/nginx/sites-available/truth-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# 5. Setup SSL (optional)
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com

# 6. Configure firewall
sudo apt install -y ufw
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

**Time: ~10-15 minutes**

## Required Configuration

### Edit .env file

```bash
sudo nano /var/www/truth-app/.env
```

Add your keys:
```env
PORT=3001
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-your-actual-key-here
SEARCH_API_KEY=your-google-key-here
SEARCH_ENGINE_ID=your-engine-id-here
```

Save and restart:
```bash
pm2 restart truth-app
```

## Verification

### 1. Test Application
```bash
curl http://localhost:3001/api/health
```

Should return: `{"status":"ok",...}`

### 2. Test from Browser
Open: `http://your-domain.com` or `http://your-server-ip`

### 3. Check Logs
```bash
pm2 logs truth-app
```

## Common Issues

### Port 3001 in use
```bash
# Check what's using the port
sudo lsof -i :3001
# Change PORT in .env if needed
```

### Can't access from browser
```bash
# Check firewall
sudo ufw status
# Allow HTTP/HTTPS
sudo ufw allow 'Nginx Full'
```

### API keys not working
```bash
# Verify .env file
cat /var/www/truth-app/.env
# Restart after changes
pm2 restart truth-app
```

## Daily Operations

### View Status
```bash
pm2 status
```

### View Logs
```bash
pm2 logs truth-app
```

### Restart App
```bash
pm2 restart truth-app
```

### Update App
```bash
cd /var/www/truth-app
git pull
npm install --production
pm2 restart truth-app
```

## Cost Estimate

**Monthly Cost: ~$10-15**

- Server: $5-10/month (1GB RAM)
  - DigitalOcean: $6/month
  - Linode: $5/month
  - Hetzner: $4/month
- Domain: ~$1/month ($12/year)
- SSL: FREE (Let's Encrypt)

**API Costs (variable):**
- Anthropic: ~$0.003 per verification
- Google Search: Free (100/day)

## Next Steps

1. **Test thoroughly** with sample claims
2. **Setup monitoring** (UptimeRobot, etc.)
3. **Configure backups**
4. **Add your domain** to Google Search Console
5. **Share** with users!

## Get Help

For detailed documentation, see:
- `UBUNTU-SERVER-SETUP.md` - Complete guide
- `SETUP.md` - Application setup
- `README.md` - Application features

## Support Resources

- **Application logs**: `pm2 logs truth-app`
- **Nginx logs**: `sudo tail -f /var/log/nginx/error.log`
- **System logs**: `sudo journalctl -xe`

---

**Ready to deploy?** Run `sudo ./deploy.sh` and follow the prompts!
