import { uuidv4, isKeyEvent, keyEvents} from '../dcf-utility.js';

export default class DCFProfileToggles {

    uuid = uuidv4();

    toggleProfileElement = null;

    toggleTargetElement = null;

    toggleProfileOn = new Event(DCFProfileToggles.events('toggleProfileOn'));

    toggleProfileOff = new Event(DCFProfileToggles.events('toggleProfileOff'));

    toggleElementOn = new Event(DCFProfileToggles.events('toggleElementOn'));

    toggleElementOff = new Event(DCFProfileToggles.events('toggleElementOff'));

    toggleKeys = [];

    onKeys = [];

    offKeys = [];

    constructor(toggleProfileElement, options={}) {
        this.toggleProfileElement = toggleProfileElement;

        if (Array.isArray(options.toggleKeys)) {
            this.toggleKeys = [...options.toggleKeys];
        } else if (options.toggleKeys !== null && options.toggleKeys !== undefined && options.toggleKeys !== '') {
            this.toggleKeys.push(options.toggleKeys);
        }

        if (Array.isArray(options.onKeys)) {
            this.onKeys = [...options.onKeys];
        } else if (options.onKeys !== null && options.onKeys !== undefined && options.onKeys !== '') {
            this.onKeys.push(options.onKeys);
        }

        if (Array.isArray(options.offKeys)) {
            this.offKeys = [...options.offKeys];
        } else if (options.offKeys !== null && options.offKeys !== undefined && options.offKeys !== '') {
            this.offKeys.push(options.offKeys);
        }

        // These keys will always work
        // Do not care about case due to the implementation of keyEvents
        if (!this.toggleKeys.includes('space')) {
            this.toggleKeys.push('space');
        }
        if (!this.offKeys.includes('escape')) {
            this.offKeys.push('escape');
        }

        // Gets the info for the thing the profile toggle is toggling
        const toggleElementId = this.toggleProfileElement.dataset.controls;
        this.toggleTargetElement = document.getElementById(toggleElementId);
        if (this.toggleTargetElement === null) {
            throw new Error('Missing Toggle Element');
        }

        // Gets the info for setting up the profile toggle
        let toggleProfileIdPostfix = this.toggleProfileElement.dataset.postfix;
        if (toggleProfileIdPostfix === undefined) {
            toggleProfileIdPostfix = '';
        }
        let toggleProfileStartExpanded = this.toggleProfileElement.dataset.startExpanded;
        if (toggleProfileStartExpanded === undefined) {
            toggleProfileStartExpanded = 'false';
        }

        let toggleProfileRequired = this.toggleProfileElement.dataset.required;
        if (toggleProfileRequired === undefined) {
            toggleProfileRequired = 'false';
        }

        // if it does not have an ID set it to a random one
        if (
            this.toggleProfileElement.getAttribute('id') === '' ||
            this.toggleProfileElement.getAttribute('id') === null
        ) {
            this.toggleProfileElement.setAttribute('id', this.uuid.concat('-profile-', toggleProfileIdPostfix));
        }

        // set the attributes for the profile toggle
        this.toggleProfileElement.setAttribute('aria-controls', toggleElementId);

        // set the attributes for the thing being toggled
        if (
            this.toggleTargetElement.getAttribute('aria-labelledby') !== null &&
            this.toggleTargetElement.getAttribute('aria-labelledby') !== this.toggleProfileElement.getAttribute('id')
        ) {
            throw new Error('Toggle Element Already Has Toggle Profile');
        }
        this.toggleTargetElement.setAttribute('aria-labelledby', this.toggleProfileElement.getAttribute('id'));

        // ToggleSwitched will set many of the other attributes and styles
        const expandedState = toggleProfileStartExpanded === 'true' ? 'open' : 'close';
        this.toggleSwitched(expandedState, true);

        // set up the event listeners for the profile toggle and element
        this.#eventListeners();

        if (this.toggleTargetElement.getAttribute('hidden') !== null) {
            this.toggleTargetElement.removeAttribute('hidden');
        }

        this.toggleProfileElement.classList.add('dcf-profile-toggle-initialized');
        this.toggleProfileElement.removeAttribute('hidden');

        this.toggleProfileElement.dispatchEvent(new CustomEvent(DCFProfileToggles.events('toggleProfileReady'), {
            detail: {
                classInstance: this,
            },
        }));

        this.toggleTargetElement.dispatchEvent(new CustomEvent(DCFProfileToggles.events('toggleProfileReady'), {
            detail: {
                classInstance: this,
            },
        }));
    }

    // The names of the events to be used easily
    static events(name) {
        const events = {
            toggleProfileReady: 'toggleProfileReady',
            toggleProfileOn: 'toggleProfileOn',
            toggleProfileOff: 'toggleProfileOff',
            toggleElementOn: 'toggleElementOn',
            toggleElementOff: 'toggleElementOff',
            commandClose: 'commandClose',
            commandOpen: 'commandOpen',
            commandToggle: 'commandToggle',
        };
        Object.freeze(events);

        return name in events ? events[name] : undefined;
    }

    // sets up the event listeners for the profile toggle
    #eventListeners() {
        // Toggle the element when profile toggle is clicked
        this.toggleProfileElement.addEventListener('click', (clickEvent) => {
            const switched = this.toggleSwitched();
            if (switched) {
                clickEvent.preventDefault();
            }
        }, false);

        // Show/hide element when the 'space' key is pressed
        // Hide element when the `escape` is pressed
        this.toggleProfileElement.addEventListener('keydown', (keydownEvent) => {
            this.toggleKeys.forEach((key) => {
                if (isKeyEvent(keydownEvent, keyEvents(key))) {
                    const switched = this.toggleSwitched();
                    if (switched) {
                        keydownEvent.preventDefault();
                    }
                }
            });
            this.onKeys.forEach((key) => {
                if (isKeyEvent(keydownEvent, keyEvents(key))) {
                    const switched = this.toggleSwitched('open');
                    if (switched) {
                        keydownEvent.preventDefault();
                    }
                }
            });
            this.offKeys.forEach((key) => {
                if (isKeyEvent(keydownEvent, keyEvents(key))) {
                    const switched = this.toggleSwitched('close');
                    if (switched) {
                        keydownEvent.preventDefault();
                    }
                }
            });
        }, false);

        this.toggleProfileElement.addEventListener(DCFProfileToggles.events('commandOpen'), () => {
            this.toggleSwitched('open');
        });
        this.toggleProfileElement.addEventListener(DCFProfileToggles.events('commandClose'), () => {
            this.toggleSwitched('close');
        });
        this.toggleProfileElement.addEventListener(DCFProfileToggles.events('commandToggle'), () => {
            this.toggleSwitched();
        });

        this.toggleTargetElement.addEventListener(DCFProfileToggles.events('commandOpen'), () => {
            this.toggleSwitched('open');
        });
        this.toggleTargetElement.addEventListener(DCFProfileToggles.events('commandClose'), () => {
            this.toggleSwitched('close');
        });
        this.toggleTargetElement.addEventListener(DCFProfileToggles.events('commandToggle'), () => {
            this.toggleSwitched();
        });

        // this.toggleTargetElement.addEventListener(DCFProfileToggles.events('commandOpen'), () => {
        //     this.sectionControl('open');
        // },);

        // this.toggleTargetElement.addEventListener(DCFProfileToggles.events('commandClose'),() => {
        //         this.sectionControl('close');
        // },);
    }

    // sectionControl(state = '') {
    //     const form = this.toggleTargetElement.querySelector('form');
    //     if (!form) { return; }
        
    //     const toggleSections = form.querySelectorAll('fieldset[id][data-expanded]');

    //     toggleSections.forEach((section) => {
    //         if (state === 'open') {
    //             this.#updateSection(section);
    //         } else if (state === 'close') {
    //             this.#clearSection(section);
    //         }
    //     });
    // }

    // Handles the logic for the profile toggle
    // This will only call the animations
    toggleSwitched(state = '', onload = false) {
        // Gets the labels for the profile toggle
        const toggleProfileLabelOn = this.toggleProfileElement.dataset.labelOn;
        const toggleProfileLabelOff = this.toggleProfileElement.dataset.labelOff;
        const timeoutTime = 10;

        // Toggled On
        if (
            (
                this.toggleProfileElement.getAttribute('aria-expanded') === 'false' ||
                this.toggleProfileElement.getAttribute('aria-expanded') === null ||
                this.toggleProfileElement.getAttribute('aria-expanded') === ''
            ) && (
                state === 'open' || state === ''
            )
        ) {
            this.toggleProfileElement.setAttribute('aria-expanded', 'true');
            if ('labelOff' in this.toggleProfileElement.dataset) {
                this.toggleProfileElement.setAttribute('aria-label', toggleProfileLabelOff);
            }
            this.toggleProfileElement.dispatchEvent(this.toggleProfileOn);

            // Unhide the stuff now so animations can run after
            this.toggleTargetElement.setAttribute('aria-hidden', 'false');
            this.toggleTargetElement.classList.remove('dcf-d-none');

            // If we do not have this the transition will not run on our toggled elements for some reason
            setTimeout(() => {
                this.toggleTargetElement.classList.remove('dcf-opacity-0', 'dcf-pointer-events-none');
                this.toggleTargetElement.classList.add('dcf-opacity-100', 'dcf-pointer-events-auto');
            }, timeoutTime);

            // Dispatch event in case something else is using it
            this.toggleTargetElement.dispatchEvent(this.toggleElementOn);

            // Focus on newly opened thing
            this.toggleTargetElement.focus();
            return true;

        // Toggle Off
        } else if (
            (
                this.toggleProfileElement.getAttribute('aria-expanded') === 'true' ||
                this.toggleProfileElement.getAttribute('aria-expanded') === null ||
                this.toggleProfileElement.getAttribute('aria-expanded') === ''
            ) && (
                state === 'close' || state === ''
            )
        ) {
            this.toggleProfileElement.setAttribute('aria-expanded', 'false');
            if ('labelOn' in this.toggleProfileElement.dataset) {
                this.toggleProfileElement.setAttribute('aria-label', toggleProfileLabelOn);
            }
            this.toggleProfileElement.dispatchEvent(this.toggleProfileOff);

            // Set it to hidden
            this.toggleTargetElement.setAttribute('aria-hidden', 'true');
            this.toggleTargetElement.classList.remove('dcf-opacity-100', 'dcf-pointer-events-auto');
            this.toggleTargetElement.classList.add('dcf-pointer-events-none', 'dcf-opacity-0');

            this.#hideElement(this.toggleTargetElement, onload);

            // Dispatch event in case something else is using it
            this.toggleTargetElement.dispatchEvent(this.toggleElementOff);
            return true;
        }

        return false;
    }

    /**
     * Hides element with dcf-d-none but if it has a transition or animation it will wait for that to finish
     * @param {HTMLElement} element The element we want to hide
     * @param {Boolean} onload If we are initializing the element or not
     * @returns { Void }
     */
    #hideElement(element, onload) {
        const hasAnimation =
            getComputedStyle(element).animationName !== 'none' ||
            getComputedStyle(element).transitionDuration !== '0s';


        if (onload || !hasAnimation) {
            element.classList.add('dcf-d-none');
            return;
        }

        const onEnd = () => {
            element.classList.add('dcf-d-none');
        };

        element.addEventListener('transitionend', onEnd, {once: true});
        element.addEventListener('animationend', onEnd, {once: true});
    }

    // #updateSection(section) {
    //     const inputs = section.querySelector('[data-required]');

    //     inputs.forEach((input) => {
    //         const parentToggle= input.closest('fieldset[id]');

    //         if (parentToggle !== section) {
    //             return;
    //         }

    //         input.setAttribute('data-required', 'true');
    //         input.setAttribute('required', '');
    //     });
    // }

    // #clearSection(section) {
    //     const inputs = section.querySelectorAll('[data-required]');

    //     inputs.forEach((input) => {
    //         input.setAttribute('data-required', 'false');
    //         input.removeAttribute('required');
    //     });

    //     const nestedSections = section.querySelectorAll('fieldset[id]');

    //     nestedSections.forEach((nested) => {
    //         nested.setAttribute('data-expanded', 'false');
    //     });
    // }
}
