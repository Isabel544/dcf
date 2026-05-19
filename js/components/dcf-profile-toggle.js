import DCFButtonToggles from './dcf-button-toggle.js';

const toggleSections = {};

export default class DCFProfileToggles {

    toggleProfileElement = null;

    toggleTargetElement = null;

    section = null;

    buttonToggleInstance = null;

    constructor(toggleProfileElement, options = {}) {

        this.toggleProfileElement = toggleProfileElement;

        // Initialize actual button toggle behavior
        this.buttonToggleInstance = new DCFButtonToggles(
            this.toggleProfileElement,
            options
        );

        // Get controlled section
        const targetId = this.toggleProfileElement.dataset.controls;

        this.toggleTargetElement = document.getElementById(targetId);

        if (!this.toggleTargetElement) {
            throw new Error('Missing Toggle Element');
        }

        this.section = this.toggleTargetElement;

        toggleSections[targetId] = this.section;

        // Track expanded state
        if (!this.section.hasAttribute('data-expanded')) {
            this.section.setAttribute('data-expanded', 'false');
        }

        // Event listeners
        this.#eventListeners();

        // Initial state sync
        if (
            this.toggleProfileElement.getAttribute('aria-expanded') === 'true'
        ) {
            this.section.setAttribute('data-expanded', 'true');
            this.#updateSection(this.section);
        } else {
            this.section.setAttribute('data-expanded', 'false');
            this.#clearSection(this.section);
        }
    }

    static events(name) {
        const events = {
            toggleElementOn: 'toggleElementOn',
            toggleElementOff: 'toggleElementOff',
        };

        Object.freeze(events);

        if (DCFButtonToggles.events(name) !== undefined) {
            return DCFButtonToggles.events(name);
        }

        return name in events ? events[name] : undefined;
    }

    #eventListeners() {

        this.toggleTargetElement.addEventListener(
            DCFProfileToggles.events('toggleElementOn'),
            () => {
                this.section.setAttribute('data-expanded', 'true');
                this.#updateSection(this.section);
            }
        );

        this.toggleTargetElement.addEventListener(
            DCFProfileToggles.events('toggleElementOff'),
            () => {
                this.section.setAttribute('data-expanded', 'false');
                this.#clearSection(this.section);
            }
        );
    }

    #updateSection(section) {

        const inputs = section.querySelectorAll('[data-required]');

        inputs.forEach((input) => {

            const parentToggle = input.closest('fieldset[id]');

            // Prevent nested toggles from being affected
            if (parentToggle !== section) {
                return;
            }

            input.setAttribute('data-required', 'true');
            input.setAttribute('required', '');
        });
    }

    #clearSection(section) {

        const inputs = section.querySelectorAll('[data-required]');

        inputs.forEach((input) => {
            input.setAttribute('data-required', 'false');
            input.removeAttribute('required');
        });

        const nestedSections = section.querySelectorAll('fieldset[id]');

        nestedSections.forEach((nested) => {
            nested.setAttribute('data-expanded', 'false');
        });
    }
}
