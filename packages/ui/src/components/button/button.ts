import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
/**
 * @description Selects a visual style for a basic button.
 */
export type ButtonVariant = 'regular' | 'flat' | 'suggested' | 'destructive' | 'opaque' | 'osd';

/**
 * @description Selects the shape of a basic button.
 */
export type ButtonAppearance = 'regular' | 'pill' | 'circular';

const variantClasses = new Map<ButtonVariant, string>([
	['flat', 'marsa-flat'],
	['suggested', 'marsa-suggested-action'],
	['destructive', 'marsa-destructive-action'],
	['opaque', 'marsa-opaque'],
	['osd', 'marsa-osd'],
]);

const appearanceClasses = new Map<ButtonAppearance, string>([
	['pill', 'marsa-pill'],
	['circular', 'marsa-circular'],
]);

@customElement('marsa-button')
export class MarsaButton extends LitElement {
	/**
	 * @description
	 * Selects the visual treatment.
	 * The default regular variant uses the standard raised button style.
	 * @default 'regular'
	 */
	@property({ reflect: true })
	public variant: ButtonVariant = 'regular';

	/**
	 * @description
	 * Selects the shape.
	 * The default regular appearance uses the standard rounded rectangle.
	 * @default 'regular'
	 */
	@property({ reflect: true })
	public appearance: ButtonAppearance = 'regular';

	protected render(): unknown {
		const variantClass = variantClasses.get(this.variant);
		const appearanceClass = appearanceClasses.get(this.appearance);

		return html`
        <button
		part="base"
        class=${classMap({
			'marsa-button': true,
			...(variantClass ? { [variantClass]: true } : {}),
			...(appearanceClass ? { [appearanceClass]: true } : {}),
		})}
        >
			<span><slot></slot></span>
		</button>
        `;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'marsa-button': MarsaButton;
	}
}
