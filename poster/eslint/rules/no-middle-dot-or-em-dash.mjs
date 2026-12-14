/**
 * Adapted from SaaS Starter (MIT), commit f6f4c2af, ESLint
 * no-middle-dot-or-em-dash. React's JSXText replaces the Svelte visitors.
 * Check decoded values, including escapes; comments and regexes are not text.
 */
const BANNED = /[\u00B7\u2014]/u;

const MESSAGE =
	'Shipped poster text never contains a middle dot or em dash: use a comma, colon, line break or spacing.';

const rule = {
	meta: {
		type: 'problem',
		docs: {
			description: 'Disallow a middle dot or em dash in shipped text'
		},
		schema: [],
		messages: {
			middleDotOrEmDash: MESSAGE
		}
	},
	create(context) {
		function check(node, text) {
			if (typeof text === 'string' && BANNED.test(text)) {
				context.report({ node, messageId: 'middleDotOrEmDash' });
			}
		}
		return {
			Literal(node) {
				check(node, node.value);
			},
			TemplateElement(node) {
				check(node, node.value.cooked ?? node.value.raw);
			},
			JSXText(node) {
				check(node, node.value);
			}
		};
	}
};

export default rule;
