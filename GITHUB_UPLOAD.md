# How to Upload PPRA Tender Monitor to GitHub

## Step 1: Create a GitHub Account (if you don't have one)
1. Go to https://github.com
2. Sign up for a free account
3. Verify your email

## Step 2: Create a New Repository on GitHub
1. Log in to GitHub
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Repository name: `ppra-tender-monitor` (or any name you prefer)
5. Description: "Monitor PPRA tenders and get notifications"
6. Choose **Public** or **Private**
7. **DO NOT** check "Initialize this repository with a README" (we already have files)
8. Click "Create repository"

## Step 3: Initialize Git in Your Project

Open PowerShell/Terminal in your project folder and run:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Make your first commit
git commit -m "Initial commit: PPRA Tender Monitor"

# Add your GitHub repository as remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/ppra-tender-monitor.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 4: If You Get Authentication Errors

GitHub requires authentication. You have two options:

### Option A: Use GitHub Desktop (Easiest)
1. Download GitHub Desktop: https://desktop.github.com/
2. Install and sign in with your GitHub account
3. File → Add Local Repository → Select your project folder
4. Click "Publish repository" button

### Option B: Use Personal Access Token
1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Give it a name like "PPRA Monitor"
4. Select scopes: `repo` (full control)
5. Click "Generate token"
6. Copy the token (you won't see it again!)
7. When pushing, use the token as password:
   ```bash
   git push -u origin main
   # Username: your-github-username
   # Password: paste-your-token-here
   ```

## Step 5: Verify Upload
1. Go to your GitHub repository page
2. You should see all your project files
3. Make sure `.env` file is NOT visible (it's in .gitignore)

## Important Notes:

✅ **Files that WILL be uploaded:**
- All source code files
- package.json files
- README.md
- Configuration files (except .env)

❌ **Files that WON'T be uploaded (protected by .gitignore):**
- `.env` (your email credentials - safe!)
- `node_modules/` (dependencies)
- `database.db` (your database file)
- `*.log` files

## After Uploading:

### For Others to Use Your Project:
1. They need to clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/ppra-tender-monitor.git
   cd ppra-tender-monitor
   ```

2. They need to create their own `.env` file (copy from `.env.example` if you add one)

3. Install dependencies:
   ```bash
   npm install
   cd client && npm install && cd ..
   ```

## Updating Your Repository Later:

When you make changes and want to upload them:

```bash
# Check what files changed
git status

# Add changed files
git add .

# Commit changes
git commit -m "Description of your changes"

# Push to GitHub
git push
```

## Troubleshooting:

**"fatal: not a git repository"**
- Run `git init` first

**"remote origin already exists"**
- Run `git remote remove origin` then add it again

**"Authentication failed"**
- Use GitHub Desktop or Personal Access Token (see Step 4)

**"Permission denied"**
- Make sure you're using the correct repository URL
- Check that you have write access to the repository

