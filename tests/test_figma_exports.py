import shutil
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


@unittest.skipUnless(shutil.which("node"), "Node is needed to check Figma JavaScript entry points")
class FigmaExportTests(unittest.TestCase):
    def test_documented_exporters_are_callable_in_plugin_scope(self):
        result = subprocess.run(["node", "-e", """
            const fs = require('node:fs');
            const vm = require('node:vm');
            const assert = require('node:assert/strict');
            const scripts = {
                'export_figma.js': ['exportFosIcons'],
                'export_modifiers_figma.js': ['exportFosModifiers', 'exportFosPresets'],
                'expose_modifiers_figma.js': ['exposeFosModifierProperties'],
            };
            for (const [file, names] of Object.entries(scripts)) {
                const context = vm.createContext({});
                new vm.Script(fs.readFileSync('scripts/' + file, 'utf8')).runInContext(context);
                for (const name of names) {
                    assert.equal(typeof context[name], 'function', file + ': ' + name);
                }
            }
        """], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_component_count_includes_separate_brands_but_not_reference_variants(self):
        result = subprocess.run(["node", "-e", """
            const fs = require('node:fs');
            const vm = require('node:vm');
            const assert = require('node:assert/strict');
            const context = vm.createContext({});
            new vm.Script(fs.readFileSync(
                'scripts/export_figma.js', 'utf8'
            )).runInContext(context);
            const set = (styles, size = '24') => ({
                type: 'COMPONENT_SET',
                variantGroupProperties: {
                    ...(size ? {Size: {values: [size]}} : {}),
                    Style: {values: styles},
                },
            });
            const page = nodes => ({findAll: predicate => nodes.filter(predicate)});
            const regularFilled = ['Regular', 'Filled'];
            assert.equal(context.countFosComponentPairs([
                page([set([...regularFilled, 'Duocolor', 'Duotone'])]),
                page([
                    set(regularFilled), set(regularFilled),
                    set(['Brand', 'Gray', 'White'], null),
                    set(regularFilled, '16'), set(['Regular']),
                    {type: 'INSTANCE'},
                ]),
            ]), 3);
        """], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
