import * as assert from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as vscode from 'vscode';

suite('Copy selection integration', function () {
	this.timeout(30000);

	let tempDir: string;
	let editor: vscode.TextEditor;
	let originalClipboard: string;

	suiteSetup(async () => {
		assert.strictEqual(vscode.workspace.getConfiguration('chat').get<boolean>('disableAIFeatures'), true);
		const formats = vscode.workspace.getConfiguration().get<unknown[]>('section-info.output.formats');
		assert.deepStrictEqual(formats, [], 'Integration test requires the default output format');

		originalClipboard = await vscode.env.clipboard.readText();
		tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'section-info-test-'));
		const filePath = path.join(tempDir, 'sample.ts');
		fs.writeFileSync(filePath, 'first line\n  const answer = 42;\n  return answer;\n');
		const extension = vscode.extensions.getExtension('akiega.quick-copy-as-markdown');
		assert.ok(extension, 'Extension must be installed in the test host');
		await extension.activate();
		const document = await vscode.workspace.openTextDocument(filePath);
		editor = await vscode.window.showTextDocument(document);
	});

	suiteTeardown(async () => {
		try {
			if (originalClipboard !== undefined) {
				await vscode.env.clipboard.writeText(originalClipboard);
			}
			await vscode.commands.executeCommand('workbench.action.closeAllEditors');
		} finally {
			if (tempDir !== undefined) {
				fs.rmSync(tempDir, { recursive: true, force: true });
			}
		}
	});

	test('copies a multiline selection and updates it for a new selection', async () => {
		const filePath = editor.document.uri.fsPath.replace(/\\/g, '/');
		const relativePath = vscode.workspace.asRelativePath(filePath);

		editor.selection = new vscode.Selection(1, 2, 2, 16);
		await vscode.env.clipboard.writeText('clipboard sentinel');
		await vscode.commands.executeCommand('extension.QuickCopyAsMd.copyToClipboard');
		assert.strictEqual(
			await vscode.env.clipboard.readText(),
			`file: ${relativePath}\nline:2-3\ncode:\n\`\`\`typescript\n  const answer = 42;\n  return answer;\n\`\`\`\n`
		);

		editor.selection = new vscode.Selection(0, 6, 0, 10);
		await vscode.commands.executeCommand('extension.QuickCopyAsMd.copyToClipboard');
		assert.strictEqual(
			await vscode.env.clipboard.readText(),
			`file: ${relativePath}\nline:1\ncode:\n\`\`\`typescript\n      line\n\`\`\`\n`
		);
	});
});
