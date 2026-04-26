#!/usr/bin/env node

/**
 * ============================================================
 * ENTITY SOCIETY SAAS - Automated Setup Script (Node.js)
 * ============================================================
 * Cross-platform setup for Windows, Mac, Linux
 * This script automates project setup and GitHub push
 * ============================================================
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const readline = require('readline');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m'
};

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  warn: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.cyan}ℹ️  ${msg}${colors.reset}`),
  step: (num, msg) => console.log(`\n${colors.bright}${colors.cyan}[Step ${num}] ${msg}${colors.reset}`),
  section: (msg) => console.log(`\n${colors.bright}${colors.yellow}${msg}${colors.reset}`)
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (prompt) => {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer);
    });
  });
};

const exec = (cmd, silent = false) => {
  try {
    const output = execSync(cmd, { encoding: 'utf-8' });
    if (!silent) log.success(`Executed: ${cmd}`);
    return output.trim();
  } catch (error) {
    if (!silent) log.error(`Failed: ${cmd}`);
    throw error;
  }
};

const createDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const writeFile = (filePath, content) => {
  const dir = path.dirname(filePath);
  createDir(dir);
  fs.writeFileSync(filePath, content, 'utf-8');
};

const fileContent = {
  packageJson: () => ({
    name: "entity-society-saas",
    version: "1.0.0",
    description: "Token-based premium SaaS with page creator & phishing detector",
    private: true,
    scripts: {
      dev: "next dev",
      build: "next build",
      start: "next start",
      lint: "next lint",
      "prisma:generate": "prisma generate",
      "prisma:migrate": "prisma migrate dev",
      "prisma:push": "prisma db push",
      "prisma:studio": "prisma studio",
      "prisma:seed": "node prisma/seed.js",
      test: "jest"
    },
    dependencies: {
      "next": "^14.0.0",
      "react": "^18.2.0",
      "react-dom": "^18.2.0",
      "@prisma/client": "^5.7.0",
      "jsonwebtoken": "^9.1.2",
      "dotenv": "^16.3.1",
      "cors": "^2.8.5",
      "uuid": "^9.0.1",
      "recharts": "^2.10.0",
      "netlify-identity-widget": "^1.10.2"
    },
    devDependencies: {
      "@types/react": "^18.2.0",
      "@types/node": "^20.0.0",
      "prisma": "^5.7.0",
      "jest": "^29.7.0",
      "eslint": "^8.54.0",
      "eslint-config-next": "^14.0.0"
    }
  }),

  gitignore: `# Dependencies
node_modules
/.pnp
.pnp.js

# Environment
.env
.env.local
.env.production.local
.env.development.local
.env.test.local

# Build
/.next
/out
/dist
/build

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.pnpm-debug.log*
lerna-debug.log*

# OS
.DS_Store
Thumbs.db

# IDE
.vscode
.idea
*.swp
*.swo
*~

# Database
*.sqlite
.prisma

# Testing
.coverage
.jest_cache

# Vercel
.vercel

# misc
.env*.local
`,

  envLocal: (dbUrl, jwtSecret, adminEmail) => `# Database (Neon PostgreSQL)
DATABASE_URL="${dbUrl}"

# JWT Secret
JWT_SECRET=${jwtSecret}

# Admin email
ADMIN_EMAIL=${adminEmail}

# Environment
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3000

# Netlify Identity (optional)
NEXT_PUBLIC_NETLIFY_IDENTITY_URL=
`,

  envExample: `# Database (Neon PostgreSQL)
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"

# JWT Secret (generate with: openssl rand -hex 32)
JWT_SECRET=your_jwt_secret_here

# Admin email (site owner)
ADMIN_EMAIL=admin@example.com

# Environment
NODE_ENV=production

# API URLs
NEXT_PUBLIC_API_URL=https://your-domain.vercel.app

# Netlify Identity (optional)
NEXT_PUBLIC_NETLIFY_IDENTITY_URL=https://your-netlify-site.netlify.app
`
};

async function main() {
  console.clear();
  console.log(`${colors.bright}${colors.cyan}
  ╔═══════════════════════════════════════════════════════════╗
  ║  🚀 ENTITY SOCIETY SAAS - Automated Setup               ║
  ║     Token-based Premium SaaS Platform                    ║
  ╚═══════════════════════════════════════════════════════════╝
${colors.reset}`);

  try {
    // Step 1: Check Prerequisites
    log.step(1, 'Checking prerequisites');
    try {
      exec('git --version', true);
      log.success('Git installed');
      exec('node --version', true);
      log.success('Node.js installed');
      exec('npm --version', true);
      log.success('npm installed');
    } catch {
      log.error('Missing required tools. Please install Git, Node.js 20+, and npm');
      process.exit(1);
    }

    // Step 2: Get GitHub Info
    log.step(2, 'GitHub Configuration');
    const githubUsername = await question(`${colors.cyan}GitHub Username: ${colors.reset}`);
    const repoName = await question(`${colors.cyan}GitHub Repo Name [entity-society-saas]: ${colors.reset}`);
    const finalRepoName = repoName || 'entity-society-saas';
    const githubRepo = `https://github.com/${githubUsername}/${finalRepoName}.git`;
    log.success(`GitHub Repo: ${githubRepo}`);

    // Step 3: Environment Variables
    log.step(3, 'Environment Variables');
    const defaultDbUrl = 'postgresql://neondb_owner:npg_Q09ZIYfgvSxW@ep-lingering-mud-a7p24m43-pooler.ap-southeast-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
    const defaultJwt = '6b372ee4b3bb0dd13679d0c3ee83d931a64ef246ad91eac8f19030c46655c2ac';
    const defaultAdmin = 'davidchukwuyem73@gmail.com';

    const databaseUrl = await question(`${colors.cyan}Database URL [default]: ${colors.reset}`);
    const jwtSecret = await question(`${colors.cyan}JWT Secret [default]: ${colors.reset}`);
    const adminEmail = await question(`${colors.cyan}Admin Email [default]: ${colors.reset}`);

    const finalDbUrl = databaseUrl || defaultDbUrl;
    const finalJwt = jwtSecret || defaultJwt;
    const finalAdmin = adminEmail || defaultAdmin;

    log.success('Environment variables configured');

    // Step 4: Create Directories
    log.step(4, 'Creating project structure');
    const dirs = [
      'pages/api/admin',
      'pages/api/p',
      'lib',
      'prisma',
      'styles',
      'public',
      '.github/workflows',
      'scripts',
      'netlify/functions'
    ];
    dirs.forEach(dir => createDir(dir));
    log.success('Directories created');

    // Step 5: Create Files
    log.step(5, 'Creating configuration files');
    
    writeFile('.env.local', fileContent.envLocal(finalDbUrl, finalJwt, finalAdmin));
    log.success('.env.local created');

    writeFile('.env.example', fileContent.envExample);
    log.success('.env.example created');

    writeFile('.gitignore', fileContent.gitignore);
    log.success('.gitignore created');

    writeFile('package.json', JSON.stringify(fileContent.packageJson(), null, 2));
    log.success('package.json created');

    // Step 6: Initialize Git
    log.step(6, 'Git Configuration');
    
    if (!fs.existsSync('.git')) {
      exec('git init');
      log.success('Git initialized');
    }

    exec(`git config user.email "${finalAdmin}"`, true);
    exec(`git config user.name "Entity Society Admin"`, true);
    log.success('Git user configured');

    // Step 7: Add & Commit
    log.step(7, 'Adding files to Git');
    
    exec('git add .', true);
    log.success('Files staged');

    exec('git commit -m "🚀 Initial commit: Entity Society SaaS Platform\\n\\n- Token-based premium access system\\n- Page creator with tracking\\n- Phishing detector tool\\n- Admin dashboard\\n- PostgreSQL + Prisma ORM\\n- Vercel/Netlify ready\\n\\n© ENTITY SOCIETY RIGHTS RESERVED"', true);
    log.success('Commit created');

    // Step 8: Push to GitHub
    log.step(8, 'Pushing to GitHub');

    try {
      exec('git remote rm origin', true);
    } catch {
      // Ignore if remote doesn't exist
    }

    exec(`git remote add origin ${githubRepo}`, true);
    log.success(`Remote added: ${githubRepo}`);

    exec('git branch -M main', true);
    log.success('Branch set to main');

    log.warn('Attempting to push... (you may need to authenticate)');
    exec('git push -u origin main', true);
    log.success('Successfully pushed to GitHub!');

    // Final Instructions
    log.section('✅ SETUP COMPLETE!');
    
    console.log(`
${colors.cyan}📋 Next Steps:${colors.reset}

  1. ${colors.bright}Install dependencies:${colors.reset}
     ${colors.yellow}npm install${colors.reset}

  2. ${colors.bright}Generate Prisma client:${colors.reset}
     ${colors.yellow}npm run prisma:generate${colors.reset}

  3. ${colors.bright}Run database migrations:${colors.reset}
     ${colors.yellow}npx prisma migrate dev --name init${colors.reset}

  4. ${colors.bright}Seed database (optional):${colors.reset}
     ${colors.yellow}npm run prisma:seed${colors.reset}

  5. ${colors.bright}Start development server:${colors.reset}
     ${colors.yellow}npm run dev${colors.reset}

  6. ${colors.bright}Deploy to Vercel:${colors.reset}
     ${colors.yellow}npm i -g vercel && vercel --prod${colors.reset}

${colors.cyan}📊 Project Info:${colors.reset}
  Repository: ${colors.yellow}${githubRepo}${colors.reset}
  Admin Email: ${colors.yellow}${finalAdmin}${colors.reset}
  Database: ${colors.yellow}Neon PostgreSQL${colors.reset}

${colors.cyan}🔐 Security Reminders:${colors.reset}
  • .env.local contains secrets (${colors.red}never commit${colors.reset})
  • .env.example is safe to commit
  • Add env vars to Vercel/Netlify dashboard
  • Verify .gitignore includes .env files

${colors.cyan}📞 Support:${colors.reset}
  Admin: Chukwuyem David
  WhatsApp: 07068019293
  Email: davidchukwuyem73@gmail.com

${colors.green}${colors.bright}🎉 Happy coding!${colors.reset}
    `);

  } catch (error) {
    log.error(`Setup failed: ${error.message}`);
    console.error(error);
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();
