/*
    Draw settings from g (general), r (render & general), m (module), or d (directly inside):
    - g parent         >> type obj: 'magic_circle'
    - d inheritance    >> ['inherit'], 'inherited'
    - r line width     >> ['inherit'], type numb
    - r line join      >> ['inherit'],'miter', 'bevel', 'round'
    - r color          >> ['inherit'], type any
    - g inc angle      >> [0], type numb
    - g off angle      >> [0], type numb
    - m fill style     >> 'clear', ['line'], 'fill' and 'clearCenter', 'fillCenter' for arcs
    - g scale          >> type numb
    - g scale style    >> ['inherit'], 'overRide'
    - g visibility     >> type bool

    2 super classes, general (apply to all), render(apply to render classes) and associated module(s)
    x magic_circle  >> none
    x shape         >> r
    x arc           >> r
    x offset        >> g
    - group         >> g
 */

//#o Super classes
class general {
    constructor() {
        // parent child relationship
        this._parent = obj.last;
        this.parent.children.push(this);
        obj.lastChild = this;
        // default inherits
        this._scale = 1;
        this._scaleStyle = 'inherit';
        this._visibility = 1;
        // default zeros
        this._incAngle =
        this._offAngle = 0;
    }
    // parent
    get parent() { return this._parent }

    // incAngle & offAngle
    get incAngle() { return this._incAngle }
    get offAngle() { return this._offAngle }

    set incAngle(val) {
        if (typeof val == 'number' && val != Infinity) {
            this._offAngle += angle * (val - this._incAngle)
            this._offAngle %= 360
            this._incAngle = val;
        } else throw Error(`angle increment of ${this.ref} must be a real number`)
    }
    // scale
    set scale(val) {
        if (val == 'inherit' || val >= 0 && val != Infinity)
            this._scale = val
        else throw Error(`scale of ${this.ref} must be a number or 'inherit'`)
    }

    get scale() {
        if (this._scaleStyle == 'overRide')
            return this._scale 
        return this._scale * this.parent._scale
    }

    // scale style
    get scaleStyle() { return this._scaleStyle }

    set scaleStyle(val) {
        if (['inherit','overRide'].includes(val))
            this._scaleStyle = val
        else throw Error(`scaleStyle of ${this.ref} must be 'inherit' or 'overRide'`)
    }

    // visibility
    get visibility() { 
        return this._visibility 
    }

    set visibility(val) {
        this._visibility = Boolean(val)
    }
    // error tag
    get ref() {
        return `obj[${obj.indexOf(this.parent)}].children[${this.parent.children.indexOf(this)}]`
    }
}

class render extends general {
    constructor() {
        super()
        // draw settings
        this._lineJoin = this.parent.inheritance ? this.parent._lineJoin : 'inherit';
        this._lineWidth = this.parent.inheritance ? this.parent._lineWidth : 'inherit';
        this._color = this.parent.inheritance ? this.parent.color : 'inherit';
        this._fillStyle = 'line'; // fill style >> 'clear', ['line'], 'fill'
    }
    // fill style
    get fillStyle() {
        return typeof this._fillStyle == 'number' ? this._fillStyle : ['clear','line','fill'].indexOf(this._fillStyle) - 1;
    }
    set fillStyle(val) {
        if (['clear','line','fill',-1,0,1].includes(val))
            this._fillStyle = val
        else throw Error(`fillStyle of ${this.ref} must be 'clear', 'line', or 'fill', or the indexes: -1, 0, and 1`)
    }
    // line Width & Join
    get lineWidth() { return this._lineWidth == 'inherit' ? this.parent._lineWidth : this._lineWidth }
    get lineJoin() { 
        if (this._lineJoin == 'inherit')
            return this.parent._lineJoin
        return ['miter','bevel','round'].includes(this._lineJoin) ? this._lineJoin : ['miter','bevel','round'].indexOf(this._lineJoin) 
    }

    set lineWidth(val) {
        if (val == 'inherit' || typeof val == 'number' && val != Infinity && val >= 0)
            this._lineWidth = val
        else throw Error(`lineWidth of ${this.ref} must be a non negative, real number or 'inherit'`)
    }

    set lineJoin(val) {
        if (['miter','bevel','round',0,1,2].includes(val) || val == 'inherit')
            this._lineJoin = val
        else throw Error(`lineJoin of ${this.ref} must be 'miter', 'bevel', or 'round'`)
    }
    // color 
    set color(val) { this._color = val }
    get colorObj() { return this._color }

    get color() { 
        if (this._color == 'inherit')
            return this.parent._color
        if (this._color instanceof RGB || this._color instanceof HSL)
            return this._color.str
        return this._color
    }

    DrawSetup() {
        context.strokeStyle = this.color.str || this.color;
        context.fillStyle = this.color.str || this.color;
        context.lineJoin = this.lineJoin;
        context.lineWidth = this.lineWidth;
    }
}

//#o Parent
class magic_circle {
    constructor(x = 0, y = 0, scale = 1) {
        // assign vars
        let modDraw = Object.fromEntries( Object.entries(drawSettings).map(
            i => ['_' + i[0],i[1]]
        ))
        Object.assign(this,{_x:x,_y:y,_scale:scale,_children:[],...modDraw})
        this._visibility = 1
        this._inheritance = 'inherit'
        this._offset = {x:0,y:0}
        // add reference
        obj.push(this)
        obj.last = this
    }
    draw(){
        if (!this.visibility) { return }
        this.offset = {x:0,y:0}
        for (var i = 0; i < this.children.length; i++){
            this.children[i].draw();
        }
    }
    // children
    get children() { return this._children }

    set add(val) {
        this.children.push(val);
        return val;
    }
    // offset
    get offset() { return this._offset }

    set offset(val) {
        if (Array.isArray(val)) {
            this._offset.x = val[0];
            this._offset.y = val[1];
            return
        }
        if (typeof val == "object")
            this._offset = {...val}
    }
    // inheritance
    get inheritance() { return ['inherit','inherited'].indexOf(this._inheritance) }

    set inheritance(val) {
        if (['inherit','inherited'].includes(val))
            this._inheritance = val
        else throw Error(`child inheritance of ${this.ref} must be 'inherit' or 'inherited'`)
    }
    // color
    set color(val) { this._color = val }
    get colorObj() { return this._color }
    get color() { return this._color.str || this._color }
    // position
    get x() { return this._x }
    get y() { return this._y }

    set x(val) { 
        if (typeof val == 'number' && val !== Infinity)
            this._x = val
        else throw Error(`x position of ${this.ref} must be a finite number`)
    }

    set y(val) { 
        if (typeof val == 'number' && val !== Infinity)
            this._y = val
        else throw Error(`y position of ${this.ref} must be a finite number`)
    }
    // scale
    get scale() { return this._scale }

    set scale(val) {
        if (typeof val == 'number' && val != Infinity && val >= 0)
            this._scale = val
        else throw Error(`scale of ${this.ref} must be a non negative, real number`)
    }
    // visibility
    get visibility() { return this._visibility }

    set visibility(val) {
        this._visibility = Boolean(val)
    }

    // ref
    get ref() {
        return `obj[${obj.indexOf(this)}]`
    }

}

//#o Objects
class shape extends render {
    constructor(radius = 0,sides = 0,angle = 0,incAngle = 0) {
        super();
        Object.assign(this,{_radius:radius, _sides:sides, _angle:angle, _incAngle:incAngle})
    }
    draw() {
        // setup
        if (this.visibility == false) { return 0 }
        this.DrawSetup();
        // draw
        context.beginPath();
        for(var i = 0; i < this._sides + 0; i++){
            var fx = (this._offAngle + angle * -this._incAngle - this._angle + (360/this._sides) * i) * PI;
            
            // console.log(JSON.stringify(this.parent.offset));
            context.lineTo(
                this.parent._x + this.parent.offset.x + this._radius * this.scale * -Math.sin(fx),
                this.parent._y + this.parent.offset.y + this._radius * this.scale * -Math.cos(fx)
            )
        }
        context.closePath();
        // clear
        if (this.fillStyle == -1) {
            context.save();
            context.clip();
            context.clearRect(this.parent._x - this.radius,this.parent._y - this.radius,this.radius * 2,this.radius * 2);
            context.restore();
        }
        // stroke & fill
        if (this.fillStyle >= 0)
            context.stroke();
        if (this.fillStyle == 1)
            context.fill();
    }
    // sides
    get sides() { return this._sides }

    set sides(val) {
        if (typeof val == 'number' && val != Infinity && val >= 2)
            this._sides = val
        else throw Error(`sides of ${this.ref} must be a non negative, real number`)
    }

    // radius
    get radius() { return this._radius }
    set radius(val) {
        if (typeof val == 'number' && val != Infinity && val >= 2)
            this._radius = val
        else throw Error(`radius of ${this.ref} must be a non negative, real number`)
    }
}

class arc extends render {
    constructor(radius = 0,angle1 = 0,angle2 = 360,incAngle = 0,rotation = 0) {
        super()
        Object.assign(this,{_angle1:angle1, _angle2:angle2, _rotation:rotation, _incAngle:incAngle})
        this._radius = typeof radius == 'number' ? [radius,radius] : radius;
        // this._radius = [radius,radius]
    }
    draw() {
        this.DrawSetup();
        context.beginPath();
        // draw
            context.ellipse(
                this.parent._x + this.parent.offset.x, // x
                this.parent._y + this.parent.offset.y, // y
            ...this._radius.map( e => e * this.scale) //  radius
            ,this._rotation * PI, // rotation
            (angle * this._incAngle - this._angle2 - this._offAngle) * PI, // angle 1
            (angle * this.incAngle - this._angle1 - this._offAngle) * PI); // angle 2
        // clear
        if (this.fillStyle == -1) {
            context.save();
            context.clip();
            context.clearRect(
                this.parent._x + this.parent.offset.x - Math.max(...this._radius) * this.scale, // x
                this.parent._y + this.parent.offset.y - Math.max(...this._radius) * this.scale, // y
                Math.max(...this._radius) * 2 * this.scale, // width
                Math.max(...this._radius) * 2 * this.scale // height
            );
            context.restore();
        }
        // clear and fill center
        if (Math.abs(this.fillStyle) == 2) {
            context.lineTo(this.parent._x,this.parent._y)
        }
        // stroke
        if (this.fillStyle == 0)
            context.stroke();
        context.closePath();
        // fill
        if (this.fillStyle >= 1) {
            context.stroke();
            context.fill();
        }
    }
    // fill style
    get fillStyle() {
        return typeof this._fillStyle == 'number' ? this._fillStyle : ['clearCenter','clear','line','fill','fillCenter'].indexOf(this._fillStyle) - 2;
    }
    set fillStyle(val) {
        if (['clearCenter','clear','line','fill','fillCenter',-2,-1,0,1,2].includes(val))
            this._fillStyle = val
        else throw Error(`fillStyle of ${this.ref} must be 'clearCenter', 'clear', 'line', 'fill', or 'fillCenter' or the indexes: -2, -1, 0, 1, and 2`)
    }
    // rotation
    get rotation(){ return this._rotation }

    set rotation(val) {
        if (typeof val == 'number' && val != Infinity)
            this._rotation = val
        else throw Error(`rotation of ${this.ref} must be a finite number`)

    }

}

class offset extends general {
    constructor(type = 'xy',a = 0,b = 0,incAngle = 0,rotation = 0,orbit = 'orbital') {
        // assignment
        super()
        Object.assign(this,{_a:a,_b:b,_incAngle:incAngle,_rotation:rotation,_orbit:orbit});
        // rad setup
        if (type == 'rad') {
            a = Array.isArray(a) ? a : [a,a];
            this._a = a[0];
            this._b = a[1];
            this._offAngle = b;
        }
        // reset
        let arg = [...arguments]
        if (arg.length == 1 && arg[0] == 'reset'){
            this._a = this._b = 'reset';
        }
        this.calibrate();
    }
    draw() {
        if (this.a == 'reset' && this.b == 'reset') {
            this.parent.offset.x =
            this.parent.offset.y = 0;
            return
        }
        // offsets
        let fx = (-this._offAngle + angle * this._incAngle) * PI
        if (this._orbit == 'orbital') {
            if (this._rotation) {
                // i have no idea what i screwed up like wtf is this???
                this.parent.offset.y -= this.b * Math.cos(-this._rotation * PI) * Math.sin(fx)    +    Math.sin(-this._rotation * PI) * Math.cos(fx) * this.a
                this.parent.offset.x -= this.b * Math.sin(-this._rotation * PI) * Math.sin(fx)    -    Math.cos(-this._rotation * PI) * Math.cos(fx) * this.a
            } else {
                this.parent.offset.x += this.a * Math.cos(-fx)
                this.parent.offset.y += this.b * Math.sin(-fx)
            }
        }
        if (this._orbit == 'circular') {
            this.parent.offset.x += this._dist * Math.cos(-fx)
            this.parent.offset.y += this._dist * Math.sin(-fx)
        }
        // reset x or y
        if (this.a === 'reset')
            this.parent.offset.x = 0;
        if (this.b === 'reset')
            this.parent.offset.y = 0;
    }

    calibrate() {
        let val = [Number(this.a) || 0, Number(this.b) || 0]
        this._angle = Math.atan2(...val);
        this._dist = Math.hypot(...val);
    }
    // type
    get type() { return this._type }

    set type(val) {
        if (['xy','rad'].includes(val))
            this._type = val
        else throw Error(`type of ${this.ref} must be 'xy' or 'rad'`)
    }

    // orbit
    get orbit() { return this._orbit }

    set orbit(val) {
        if (['orbital','circular'].includes(val))
            this._orbit = val
        else throw Error(`orbit of ${this.ref} must be 'orbital' or 'circular'`)
    }

    // position
    get a() { return this._a }
    get b() { return this._b }

    set a(val) {
        if (val === 'reset' || typeof val == 'number' && val !== Infinity) {
            this._a = val;
            this.calibrate();
        } else throw Error(`x/rad of ${this.ref} must be a finite number or 'reset'`)
    }

    set b(val) {
        if (typeof val == 'number' && val !== Infinity) {
            this._b = val;
            this.calibrate();
        } else throw Error(`y/ang position of ${this.ref} must be a finite number`)
    }
}

// colors
class RGB {
    constructor(r,g,b,a = 1) {
        Object.assign(this,{r,g,b,a})
    }

    get str() {
        return(`rgba(${this.r}, ${this.g}, ${this.b} , ${this.a})`)
    }

    copy() { return new RGB(this.r,this.g,this.b,this.a) }
}

class HSL {
    constructor(h,s,l,a = 1){
        Object.assign(this,{h,s,l,a})
    }

    get str() {
        return(`hsla(${this.h} ${this.s}% ${this.l}% / ${this.a})`)
    }

    copy() { return new HSL(this.h,this.s,this.l,this.a) }
}

const rgb = (r,g,b,a) => { return new RGB(r,g,b,a) },
hsl = (h,s,l,a) => { return new HSL(h,s,l,a) };

// modules & installer
container = {
    pk1:{
        _test:{ value:0 },
        test:{
            get: function() { return this._test },
            set: function(val) { this._test = val % 2 }
        }
    },
}

function install(obj,module) {
    func = {}
    vr = {}
    for (i in module){
        if (module[i].get || module[i].set) // Am i actually smart? wtf?
            func[i] = module[i]
        else 
            vr[i] = module[i]
    }
    // console.log(func)
    // console.log(vr);
    Object.defineProperties(obj.prototype,func)
    Object.defineProperties(obj,vr)
}

//#O TESTING AREA (NUKES MAY BE DROPPED)

class iterator {
    #gen;
    constructor(min,max,increment) {
        Object.assign(this,{_min:min,_max:max,_increment:increment})
        this.#gen = iterate(min,max,increment);
        this.package = {undefined};
    }
    // variable management
    get min() { return this._min }
    get max() { return this._max }
    get increment() { return this._increment }

    set min (val) { this.setFiniteNumber(val,'min'); }
    set max (val) { this.setFiniteNumber(val,'max'); }
    set increment (val) { this.setFiniteNumber(val,'increment'); }

    setFiniteNumber(val,variable) {
        if ( typeof val == 'number' && val != Infinity ) {
            this['_' + variable] = val;
            this.#gen = iterate(this._min,this._max,this._increment);
        } else throw Error(`Iterator ${variable} value must be a finite number`);
    }

    next() {
        this.package = this.#gen.next();
        return this.package;
    }
}

function* iterate(minimum,maximum,increment) {
    if (minimum > maximum)
        console.log('Bad boy~, you swapped the min and max values');

    let
    min = Math.min(minimum,maximum),
    max = Math.max(minimum,maximum),
    val = -increment;
    while (true) {
        val += increment
        val %= max - min + 1
        yield val + min;
    }
}

const it = new iterator(-5,5,1)

ob = {
    a: new iterator(3,5,1),
    b: 123,
    c: new iterator(-5,5,1)
}

// for (i in ob) {
//     console.log( ob[i] instanceof iterator );
// }

class test {
    static skipProxy = [
        'foo',
    ]

    static propWithType = {
        x:'Number',
        y:'Number',
        a:['Number','Array']
    }

    static propWithValue = {
        a:['inherit','baller']
    }


    prop(val) {
        if (typeof val == 'string')
            return [ val ]
        return val
    }

    constructor(x,y) {
        // setup
        Object.assign(this,{_x:x,_y:y});

        // assign proxy instead of this new instance

        return new Proxy(this,{
            get: function(obj,prop) {
                const staticObj = obj.constructor;
                // reserved properties
                if (prop == 'target')
                    return obj;

                // blacklist
                if (staticObj.skipProxy.includes(prop))
                    return Reflect.get(obj,prop);
                
                // General
                console.log('proxy get',prop);
                return Reflect.get(obj,prop)
            },

            set: function(obj,prop,val) {
                const staticObj = obj.constructor;
                // blacklist
                if (staticObj.skipProxy.includes(prop))
                    return Reflect.get(obj,prop);

                // typecheck and valuecheck
                if (staticObj.propWithType[prop] || staticObj.propWithValue[prop]) {
                    let value = obj.prop(staticObj.propWithValue[prop])
                    if (value) {
                        var value2 = value.includes(val);
                        value = value.map( e => `'${e}'` );
                        let last = String(value).lastIndexOf(',');
                        if (last == -1)
                            last = value;
                        else {
                            last = ( String(value).slice(0,last) + " or " + String(value).slice(last + 1,String(value).length) ).replaceAll(',',', ');
                        }
                        value = last;
                    }


                    // Error message... the code got messy
                    let type = obj.prop(staticObj.propWithType[prop]);
                    if (type)
                        var type2 = type.includes(val.constructor.name);
                    if (!type2 && !value2) {
                        let last = String(type).lastIndexOf(',');
                        if (last == -1)
                            last = type;
                        else
                            last = ( String(type).slice(0,last) + ' or ' + String(type).slice(last + 1,String(type).length) ).replaceAll(',',', ');
                        let error = `property ${prop} of ${staticObj.name} object must be ` // main part of error statement, YOU! change it based on where its used
                        // generated part of error statement, probably doesn't need changes
                        if (type2 || type)
                            error += `of type ${last}.`
                        if (type2 || type && value)
                            error += ' Or '
                        if (value)
                            error += `of value(s) ${value}`
                        throw Error(error);
                    }
                    console.log('correct type and value');
                }

                console.log(`proxy set ${prop} to ${val}`);
                return Reflect.set(obj,prop,val);
            }
        });
    }

    get x() {
        console.log('internal get x', this);
        return this._x;
    }

    set x(val) {
        console.log('internal set x', this);
        this._x = val;
    }

    foo() {
        console.log('test');
        return this.x;
    }
}

tt = new test(1,2);

// tt.x;

// console.log('\n');

// tt.foo();

// console.log('\n');

// tt.x = 1;

// console.log('\n');

// tt.a = 'inherit'



function createPropertyManager(obj) {
    return new Proxy(obj,{
        get: function(obj,prop) {
            const staticObj = obj.constructor;
            return Reflect.get(obj,prop)
        }, //#r end get

        set: function(obj,prop,val) {
            const staticObj = obj.constructor;

            // setup for type/valuecheck
            let
            type = transArray(staticObj.propertyTypes[prop]),
            value = transArray(staticObj.propertyValues[prop]),
            error = `Property ${prop} of ${staticObj.name} object must be `; // you only need to change this based on the object
            
            // error message generator
            let main = {type,value},
            bool = [];
            for (i in main) {
                if (main[i]) {
                    bool[i] = i == 'type' ? main[i].includes(val.constructor.name) : main[i].includes(val);
                    if (!bool[i]){
                        let message = String(main[i].map( e => "'" + e + "'" )).replace(',',', ');

                        let last = message.lastIndexOf(',');
                        let or = main[i].length > 2 ? ',' : '';

                        if (main[i].length > 1)
                            message = message.slice(0,last) + or + ' or ' + message.slice(last + 1,message.length)

                        error += `of type ${message}.`
                    }
                }
                if (type && value && i == 'type')
                    error += ' Or ';
            }

            // return or throw Error
            if (!bool['type'] && !bool['value']) 
                throw Error(error);
            return Reflect.set(obj,prop,val)
        } //#r end set
    }) //#r end proxy
}

class child {

    static propertyTypes = {
        x:['Number','Array']
    }

    static propertyValues = {
        x:'baller'
    }

    constructor(x) {
        Object.assign(this,{_x:x});
        return createPropertyManager(this);
    }

    get x() { return this._x }

    set x(val) { this._x = val } 

}

aa = new child(123);

aa.x = [1,2,3];
// console.log(aa.x);


function transArray(val) {
    if (val instanceof Array)
        return val;
    if (!(val == undefined))
    return [val];
}
