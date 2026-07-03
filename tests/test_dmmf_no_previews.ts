import fs from 'fs';

const schemaPath = 'prisma/schema.prisma';
let content = fs.readFileSync(schemaPath, 'utf8');
const originalContent = content;

// Temporarily remove previewFeatures
content = content.replace(/previewFeatures\s*=\s*\[.*?\]/, '');
fs.writeFileSync(schemaPath, content);

console.log('Generating client without preview features...');
const { execSync } = require('child_process');
try {
    execSync('pnpm exec prisma generate', { stdio: 'inherit' });

    // Now check DMMF
    const { Prisma } = require('@prisma/client');
    const userModel = (Prisma as any).dmmf.datamodel.models.find((m: any) => m.name === 'User');
    const emailField = userModel.fields.find((f: any) => f.name === 'email');
    console.log('Email field (no previews):', emailField);
    console.log('Is Unique?', emailField.isUnique);
    console.log('Is Id (id field)?', userModel.fields.find((f: any) => f.name === 'id')?.isId);
} catch (e) {
    console.error('Generation failed:', e);
} finally {
    // Restore original schema
    fs.writeFileSync(schemaPath, originalContent);
}
