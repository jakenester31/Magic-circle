const
$ = val => document.querySelector(val),
$$ = val => document.querySelectorAll(val);

const shadowCSS = new CSSStyleSheet();

fetch('shadow.css')
    .then( response => response.text())
    .then( txt => shadowCSS.replaceSync(txt) )

test = 0;
c = 0;

function child(obj = HTMLElement) {
    console.log(obj.prototype);
    function setup(obj) {
        con = '_' + obj.constructor.name;
        name = obj.constructor.name.replace('_','--')
        return class extends HTMLElement {
            constructor() { super() }
        }
    }
    let con,name;
    c = setup(obj)
    customElements.define(name,c);
}

class test_a extends HTMLElement {
    constructor() {
        super();
        // this.child(this);
        test = this;
        // shadow
        this.shadow = this.attachShadow({ mode:'open' });
        this.shadow.adoptedStyleSheets = [shadowCSS];
        // container
        this.container = document.createElement('test--a')
        this.shadow.appendChild(this.container);

        // insides
        const p = document.createElement('p');
        p.textContent = 'I HATE SHADOWS'
        c = this.container.appendChild(p);
    }
    static { this.name;child(this) }
} customElements.define('test-a',test_a);

