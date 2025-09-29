// const { createElement } = require("react");

class tab extends HTMLElement {
    static instances = new WeakSet();
    constructor() {
        super();
        tab.instances.add(this);
        if (tab.instances.length == 1) {
            new ResizeObserver(() => {
                document.querySelector('#header').style.setProperty('--tab_x_offset',getComputedStyle(this).width)
            }).observe(this)
        }
    }

    connectedCallback() {
        // close button
        self.attachments = {}
        const cover = document.createElement('div')
        cover.className = 'cover'
        const xButton = document.createElement('div')
        xButton.className = 'xButton'
        const left = document.createElement('span')
        const right = document.createElement('span')
        xButton.append(left,right)
        cover.append(xButton)
        this.append(cover)

        Object.assign(self.attachments,{cover,xButton,left,right});

        xButton.addEventListener('click',this.close.bind(this))
    }

    disconnectedCallback() {
        self.attachments.xButton.removeEventListener('click',close);
    }

    close() {
        this.remove();
    }
} customElements.define('tab-', tab);
