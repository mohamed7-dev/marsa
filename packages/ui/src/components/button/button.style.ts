import { css, unsafeCSS } from 'lit';
import buttonCss from './button.css?inline';

// const buttonStyles = css`
// 	${unsafeCSS(buttonCss)} :host {
// 		--button-color: color-mix(in srgb, currentColor 10%, transparent);
// 		--button-hover-color: color-mix(in srgb, currentColor 15%, transparent);
// 		--button-active-color: color-mix(in srgb, currentColor 30%, transparent);
// 		--button-checked-color: color-mix(in srgb, currentColor 30%, transparent);
// 		--button-checked-hover-color: color-mix(in srgb, currentColor 35%, transparent);
// 		--button-checked-active-color: color-mix(in srgb, currentColor 40%, transparent);
// 		--opaque-button-default-bg: color-mix(in srgb, var(--window-bg-color) 85%, var(--window-fg-color));

// 		--destructive-button-color: color-mix(in srgb, currentColor 15%, transparent);
// 		--destructive-button-hover-color: color-mix(in srgb, currentColor 20%, transparent);
// 		--destructive-button-active-color: color-mix(in srgb, currentColor 35%, transparent);
// 		--destructive-button-checked-color: color-mix(in srgb, currentColor 35%, transparent);
// 		--destructive-button-checked-hover-color: color-mix(in srgb, currentColor 40%, transparent);
// 		--destructive-button-checked-active-color: color-mix(in srgb, currentColor 45%, transparent);

// 		display: inline-flex;
// 		vertical-align: middle;
// 	}
// 	button {
// 		appearance: none;
// 		-webkit-appearance: none;
// 		box-sizing: content-box;
// 		margin: 0;
// 		border: 0;
// 		background: none;
// 		font: inherit;
// 		color: inherit;
// 		text-align: inherit;
// 		touch-action: manipulation;
// 		-webkit-tap-highlight-color: transparent;
// 		display: inline-flex;
// 		align-items: center;
// 		justify-content: center;
// 		position: relative;
// 		flex: none;
// 		cursor: default;
// 		-webkit-user-select: none;
// 		user-select: none;
// 	}

// 	.marsa-button {
// 		min-height: 24px;
// 		min-width: 16px;
// 		padding: 5px 10px;
// 		border-radius: var(--button-radius);
// 		font-weight: bold;
// 		background-color: var(--button-color);
// 		outline: 0 solid transparent;
// 		outline-offset: 4px;
// 		transition:
// 			outline-color 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94),
// 			outline-width 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94),
// 			outline-offset 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94),
// 			background 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94),
// 			box-shadow 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
// 	}

// 	.marsa-button:focus-visible {
// 		outline-color: color-mix(in srgb, var(--accent-color) 50%, transparent);
// 		outline-width: 2px;
// 		outline-offset: -2px;
// 	}

// 	@media (prefers-contrast: more) {
// 		.marsa-button:focus-visible {
// 			outline-color: color-mix(in srgb, var(--accent-color) 80%, transparent);
// 		}

// 		.marsa-button:hover,
// 		.marsa-button:active,
// 		.marsa-button.marsa-checked,
// 		.marsa-button[aria-checked="true"],
// 		.marsa-button[aria-pressed="true"] {
// 			box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor var(--border-opacity), transparent);
// 		}
// 	}

// 	.marsa-button:hover {
// 		background-color: var(--button-hover-color);
// 	}

// 	.marsa-button:is(:disabled, .adw-disabled, [aria-disabled="true"]) {
// 		filter: opacity(var(--disabled-opacity));
// 	}

// 	.marsa-button:active,
// 	.marsa-button.keyboard-activating {
// 		background-color: var(--button-active-color);
// 	}

// 	.marsa-button:is(:checked, .marsa-checked, [aria-checked="true"], [aria-pressed="true"]) {
// 		background-color: var(--button-checked-color);
// 	}

// 	.marsa-button:is(:checked, .marsa-checked, [aria-checked="true"], [aria-pressed="true"]):hover {
// 		background-color: var(--button-checked-hover-color);
// 	}

// 	.marsa-button:is(:checked, .marsa-checked, [aria-checked="true"], [aria-pressed="true"]):active,
// 	.marsa-button:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		).keyboard-activating {
// 		background-color: var(--button-checked-active-color);
// 	}

// 	.marsa-button.marsa-osd {
// 		min-width: 32px;
// 		min-height: 32px;
// 		color: var(--osd-fg-color);
// 		background-color: RGB(0 0 0 / 65%);
// 	}

// 	.marsa-button.marsa-osd:hover {
// 		color: white;
// 		background-color: color-mix(in srgb, black calc(0.85 * 65%), currentColor calc(0.15 * 65%));
// 	}

// 	.marsa-button.marsa-osd:active,
// 	.marsa-button.marsa-osd.marsa-keyboard-activating {
// 		color: white;
// 		background-color: color-mix(in srgb, black calc(0.75 * 65%), currentColor calc(0.25 * 65%));
// 	}

// 	.marsa-button.marsa-osd:is(:checked, .marsa-checked, [aria-checked="true"], [aria-pressed="true"]) {
// 		background-color: color-mix(in srgb, black calc(0.8 * 65%), currentColor calc(0.2 * 65%));
// 	}

// 	.marsa-button.marsa-osd:is(:checked, .marsa-checked, [aria-checked="true"], [aria-pressed="true"]):hover {
// 		background-color: color-mix(in srgb, black calc(0.75 * 65%), currentColor calc(0.25 * 65%));
// 	}

// 	.marsa-button.marsa-osd:is(:checked, .marsa-checked, [aria-checked="true"], [aria-pressed="true"]):active,
// 	.marsa-button.marsa-osd:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		).marsa-keyboard-activating {
// 		background-color: color-mix(in srgb, black calc(0.65 * 65%), currentColor calc(0.35 * 65%));
// 	}

// 	@media (prefers-contrast: more) {
// 		.marsa-button.marsa-osd {
// 			box-shadow: 0 0 0 1px currentColor;
// 		}
// 	}

// 	.marsa-button.marsa-opaque,
// 	.marsa-button.marsa-suggested-action {
// 		box-shadow: none;
// 		background-color: var(--opaque-button-default-bg);
// 		color: var(--window-fg-color);
// 	}

// 	.marsa-button.marsa-opaque:hover,
// 	.marsa-button.marsa-suggested-action:hover {
// 		background-image: linear-gradient(
// 			color-mix(in srgb, currentColor 10%, transparent),
// 			color-mix(in srgb, currentColor 10%, transparent)
// 		);
// 	}

// 	.marsa-button.marsa-opaque:active,
// 	.marsa-button.marsa-opaque.marsa-keyboard-activating,
// 	.marsa-button.marsa-suggested-action:active,
// 	.marsa-button.marsa-suggested-action.marsa-keyboard-activating {
// 		background-image: linear-gradient(RGB(0 0 6 / 20%), RGB(0 0 6 / 20%));
// 	}

// 	.marsa-button.marsa-opaque:is(:checked, .marsa-checked, [aria-checked="true"], [aria-pressed="true"]),
// 	.marsa-button.marsa-suggested-action:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		) {
// 		background-image: linear-gradient(RGB(0 0 6 / 15%), RGB(0 0 6 / 15%));
// 	}

// 	.marsa-button.marsa-opaque:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		):hover,
// 	.marsa-button.marsa-suggested-action:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		):hover {
// 		background-image: linear-gradient(RGB(0 0 6 / 5%), RGB(0 0 6 / 5%));
// 	}

// 	.marsa-button.marsa-opaque:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		):active,
// 	.marsa-button.marsa-opaque:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		).marsa-keyboard-activating,
// 	.marsa-button.marsa-suggested-action:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		):active,
// 	.marsa-button.marsa-suggested-action:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		).marsa-keyboard-activating {
// 		background-image: linear-gradient(RGB(0 0 6 / 30%), RGB(0 0 6 / 30%));
// 	}

// 	.marsa-button.marsa-suggested-action {
// 		color: var(--accent-fg-color);
// 	}

// 	.marsa-button.marsa-suggested-action,
// 	.marsa-button.marsa-suggested-action:is(
// 			:checked,
// 			.adw-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		) {
// 		background-color: var(--accent-bg-color);
// 	}

// 	.marsa-button.marsa-destructive-action {
// 		color: var(--destructive-color);
// 		background-color: var(--destructive-button-color);
// 	}

// 	.marsa-button.marsa-destructive-action:hover {
// 		background-color: var(--destructive-button-hover-color);
// 	}

// 	.marsa-button.marsa-destructive-actions:active,
// 	.marsa-button.marsa-destructive-actions.marsa-keyboard-activating {
// 		background-color: var(--destructive-button-active-color);
// 	}

// 	.marsa-button.marsa-destructive-actions:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		) {
// 		background-color: var(--destructive-button-checked-color);
// 	}

// 	.marsa-button.marsa-destructive-actions:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		):hover {
// 		background-color: var(--destructive-button-checked-hover-color);
// 	}

// 	.marsa-button.marsa-destructive-actions:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		):active,
// 	.marsa-button.marsa-destructive-actions:is(
// 			:checked,
// 			.marsa-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		).marsa-keyboard-activating {
// 		background-color: var(--destructive-button-checked-active-color);
// 	}

// 	.marsa-button.marsa-flat {
// 		background: transparent;
// 		box-shadow: none;
// 	}

// 	@media (prefers-contrast: more) {
// 		.marsa-button.marsa-flat:hover,
// 		.marsa-button.marsa-flat.adw-keyboard-activating,
// 		.marsa-button.marsa-flat:active,
// 		.marsa-button.marsa-flat:is(:checked, .adw-checked, [aria-checked="true"], [aria-pressed="true"]) {
// 			box-shadow: inset 0 0 0 1px var(--border-color);
// 		}
// 	}

// 	.marsa-button.marsa-flat:hover {
// 		background: var(--hover-color);
// 	}

// 	.marsa-button.marsa-flat:active,
// 	.marsa-button.marsa-flat.marsa-keyboard-activating {
// 		background: var(--active-color);
// 	}

// 	.marsa-button.marsa-flat:is(:checked, .adw-checked, [aria-checked="true"], [aria-pressed="true"]) {
// 		background: var(--selected-color);
// 	}

// 	.marsa-button.marsa-flat:is(:checked, .adw-checked, [aria-checked="true"], [aria-pressed="true"]):hover {
// 		background: var(--selected-hover-color);
// 	}

// 	.marsa-button.marsa-flat:is(:checked, .adw-checked, [aria-checked="true"], [aria-pressed="true"]):active,
// 	.marsa-button.marsa-flat:is(
// 			:checked,
// 			.adw-checked,
// 			[aria-checked="true"],
// 			[aria-pressed="true"]
// 		).marsa-keyboard-activating {
// 		background: var(--selected-active-color);
// 	}

// 	.marsa-button.marsa-flat:is(:disabled, .adw-disabled, [aria-disabled="true"]):not(
// 			:is(:checked, .adw-checked, [aria-checked="true"], [aria-pressed="true"])
// 		) {
// 		filter: opacity(var(--strong-disabled-opacity));
// 	}

// 	.marsa-button.marsa-circular {
// 		min-width: 34px;
// 		min-height: 34px;
// 		padding: 0;
// 		border-radius: 9999px;
// 	}

// 	.marsa-button.marsa-pill {
// 		padding: 10px 32px;
// 		border-radius: 9999px;
// 	}
// `;

const buttonStyles = css`
	${unsafeCSS(buttonCss)}
`;

export default buttonStyles;
