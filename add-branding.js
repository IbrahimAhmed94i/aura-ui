const fs = require('fs');
const { execSync } = require('child_process');

// 1. تحديث ملفات package.json باسمك
['package.json', 'apps/web/package.json'].forEach(p => {
  if (fs.existsSync(p)) {
    const pkg = JSON.parse(fs.readFileSync(p, 'utf8'));
    pkg.author = 'Ibrahim Ahmed Ibrahim Eissa';
    fs.writeFileSync(p, JSON.stringify(pkg, null, 2));
  }
});

// 2. تحديث الـ Metadata وإضافة الـ Footer
const layoutPath = 'apps/web/src/app/[locale]/layout.tsx';
let layout = fs.readFileSync(layoutPath, 'utf8');

if (layout.includes('export const metadata')) {
  layout = layout.replace(
    /export const metadata: Metadata = \{/,
    `export const metadata: Metadata = {
  authors: [{ name: 'Ibrahim Ahmed Ibrahim Eissa' }],
  openGraph: {
    title: 'Aura UI - Logistics Control Tower',
    description: 'Enterprise React Design System by Ibrahim Ahmed Ibrahim Eissa',
  },`
  );
}

if (!layout.includes('Built with')) {
  layout = layout.replace(
    '</body>',
    `  <footer className="w-full text-center py-6 text-sm text-slate-500 border-t border-slate-200 dark:border-slate-800 mt-auto">
          {dir === 'rtl' ? 'صُنع بـ ❤️ بواسطة إبراهيم أحمد إبراهيم عيسى' : 'Built with ❤️ by Ibrahim Ahmed Ibrahim Eissa'}
        </footer>
      </body>`
  );
}

fs.writeFileSync(layoutPath, layout);
console.log('✅ Branding added successfully!');

// 3. الرفع على GitHub
execSync('git add .', { stdio: 'inherit' });
execSync('git commit -m "feat: add personal branding, metadata, and footer"', { stdio: 'inherit' });
execSync('git push origin main', { stdio: 'inherit' });
console.log('🚀 Pushed to GitHub!');
