class Vector {
    #x;
    #y;
    constructor(x,y) {
        Object.assign(this,{x,y})
    }

    *[Symbol.iterator]() {
        yield this.x;
        yield this.y;
    }

    get x() { return this.#x }
    get y() { return this.#y }

    set x(val) { if (this.#validate(val)) this.#x = +val }
    set y(val) { if (this.#validate(val)) this.#y = +val }

    #validate(val) {
        if (isFinite(val)) return true
        throw Error(`X & Y of Vector must be finite numbers`)
    }

    static prince = {}; // persistentInstances
    static new(x,y,id = null) {
        if (Object.hasOwn(this.prince,id)) {
            this.prince[id].x = x;
            this.prince[id].y = y;
            return this.prince[id];
        }
        if (id === null)
            return new this(x,y);
        this.prince[id] = new this(x,y);
        return this.prince[id];
    }
}


class AbsVector extends Vector {
    #anchorX = () => 0;
    #anchorY = () => 0;
    anchors = {
        x: {
            left() { return 0 },
            center() { return canvas.width / 2 },
            right(x) { return canvas.width - x * 2 }
        },
        y: {
            top() { return 0 },
            center(y) { return canvas.height / 2 - y * 2 },
            bottom(y) { return canvas.height - y * 2 }
        },
    }

    anchor(y,x) {
        if (x && y && 'bound ' + x != this.#anchorX.name && 'bound ' + y != this.#anchorY.name) {
            if (Object.hasOwn(this.anchors.y,y))
                this.#anchorY = this.anchors.y[y].bind(this,super.y);
            if (Object.hasOwn(this.anchors.x,x))
                this.#anchorX = this.anchors.x[x].bind(this,super.x);
        }
        return this;
    }
    
    constructor(x,y) {
        super(x,y);
    }

    get x() { 
        let x = super.x + this.#anchorX();
        return (x - workspace.x) / workspace.scale; 
    }
    get y() { 
        let y = super.y + this.#anchorY();
        return (y - workspace.y) / workspace.scale 
    }

    set x(val) { super.x = val }
    set y(val) { super.y = val }
}