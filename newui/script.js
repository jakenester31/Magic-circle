const $ = val => document.querySelector(val),
$$ = val => document.querySelectorAll(val),
canvas = $('#workspace'),
context = canvas.getContext('2d');

resign = (a,b,c) => {
    a = a instanceof Array ? a : [a];
    let result = [...a]
    if (b instanceof Array && c instanceof Array) { // array array
        if (!(b.length == c.length)) { throw Error('b & c array length must be equal') }
        for (i in b) {
            x = 0;
            a.forEach( e => { e == b[i] && (result[x] = c[i]); x++ } )
        }
        return result;
    }
    if (b instanceof Array) { // array val
        for (i in b) {
            x = 0;
            a.forEach( e => { e == b[i] && (result[x] = c); x++ } )
        }
        return result
    }
    // val val
    x = 0;
    a.forEach( e => { e == b && (result[x] = c); x++ } )
    return a.length > 1 ? result : result[0];
}

// drag
$('#drag').addEventListener('mousedown', e => {
    function running(e){
        // clipping
        let x = e.clientX;
        e.clientX < 200 && (x = 200);
        e.clientX < 130 && (x = 0);
        // set style
        $('body').style.setProperty('--sidebar_pre-width',x + 'px');
        $('body').style.cursor = 'e-resize'
        $('#drag').style.backgroundColor = 'rgb(10, 157, 248)';
        $('#sidebar').classList.remove('hide');
        if (e.clientX < 130) {
            $('#sidebar').classList.add('hide');
        }
    }
    function cancel() {
        $('body').style.cursor = ''
        $('#drag').style.backgroundColor = '';
        removeEventListener('mousemove',running);
        removeEventListener('mouseup',cancel);
    }
    if (!e.shiftKey) {
        addEventListener('mousemove',running);
        addEventListener('mouseup',cancel);
    }
})

// hamburger
$('#hamburger').addEventListener('click', function() {
    $('#hamburger').classList.toggle('active');
    $('#menu').classList.toggle('active');
})

new ResizeObserver(function() {
    if ( getComputedStyle($('#menu')).position == 'static') {
        $('#hamburger').classList.remove('active');
        $('#menu').classList.remove('active');
    }
}).observe( $('#menu') )


// canvas
setInterval(draw,30)

new ResizeObserver(function(){
    canvas.height = canvas.clientHeight;
    canvas.width = canvas.height * (canvas.clientWidth / canvas.clientHeight);
    draw();
}).observe(canvas);

function draw(){
    context.clearRect(0,0,canvas.width,canvas.height)
    context.fillRect(10,10,100,100);
    context.fillText('Hello world',100,300)
}

// drop down menu events
!function(){
    let select = [...$$('select')];
    old = {}
    for (index in select) {
        old[index] = select[index].value
        select[index].addEventListener('change', e => {
            let index = select.indexOf(e.target);
            // package
            pk = {
                target: e.target,
                name:e.target.name,
                value: e.target.value.toLowerCase(),
                old: old[index].toLowerCase()
            }
            old[index] = pk.value;
            // selected item
            if (pk.name == 'class') {
                // convert names to corresponding values
                [old[index],pk.value,pk.old] = resign([old[index],pk.value,pk.old],'magic circle','magic')
                // toggle class
                $('#selected_item').classList.add(pk.value);
                $('#selected_item').classList.remove(pk.old);
            }

            // hidden items
            if (pk.target.getAttribute('parent')){
                // setup
                pk.parent = $(`[parent_name=${e.target.getAttribute('parent')}]`);
                pk.show = pk.target.options[pk.target.selectedIndex].getAttribute('show')
                // apply changes
                pk.parent.classList.remove('show');
                if (pk.show !== null) { 
                    pk.parent.classList.add('show');
                }
            }

        })
    }
}()


// degree slider

class degree_slider extends HTMLElement {
constructor() {
    super();
    this.ignore = 0;
    console.log('created');

    this.addEventListener('mousedown', e => {
        if (this.ignore) { return }
        let rect = this.getBoundingClientRect();
        rect.cy = (rect.top + rect.bottom) / 2;
        if (e.clientY < rect.cy) {
            this.count += 2;
        }
        this.count--;
        if (this.count < 0) {
            this.count = 0;
            return;
        }
        if (this.count > 8) {
            this.count = 8;
            return;
        }
        let i = 0;
        this.div.childNodes.forEach(
            e => { e.setAttribute('deg', i * 180 / this.count + 'deg'); i++ }
        )
        if (this.div.childNodes.length < this.count)
            this.div.appendChild( this.line.cloneNode(true) ).setAttribute('deg',i * 180 / this.count +'deg')
        else
            this.div.lastChild.remove();
    })
}

connectedCallback() {
    // vars
    this.div = document.createElement('div');
    this.line = document.createElement('deg-line');
    this.handle = document.createElement('deg-handle');
    this.count = 2;
    // elements
    this.appendChild(this.div)
    for (var i = 0; i < this.count; i++) {
        this.div.appendChild( this.line.cloneNode(true) ).setAttribute('deg',i * 180 / this.count +'deg')
    }
    this.lines = this.div.childNodes
    this.appendChild(this.handle)
}
}

class degree_handle extends HTMLElement {
constructor() {
    super();
    this.addEventListener('mousedown', e => {
        function move(e) {
            // var
            let rect = target.getBoundingClientRect();
            rect.cx = (rect.left + rect.right) / 2;
            rect.cy = (rect.top + rect.bottom) / 2;
            // deg
            let deg = Math.atan2( rect.cx - e.clientX, rect.cy - e.clientY) * 180 / Math.PI + 90;
            deg < 0 && (deg += 360);
            // set
            let inc = 180 / target.count,
            quad = ( Math.ceil( (deg + inc / 2) / inc ) % (target.count * 2 + 1) ) - 1;
            quad == -1 && (quad = target.count * 2);
            if ( range2(inc * quad, 5, deg) )
                deg = inc * quad
            let string = String(deg).slice(0,(String(deg).indexOf('.') + 1 || 10) + 2);
            target.setAttribute('deg',string + 'deg')
        }
        function stop() {
            target.ignore = 0;
            removeEventListener('mousemove',move);
            removeEventListener('mouseup',stop)
        }
        let target = e.target.parentNode;
        target.ignore = 1;
        addEventListener('mousemove',move);
        addEventListener('mouseup',stop)
    })
}
}

class degree_line extends HTMLElement {
constructor() {
    super();
}
}

customElements.define('deg-line',degree_line);
customElements.define('deg-slider',degree_slider);
customElements.define('deg-handle',degree_handle);

function range(min,val,max,mode = 'on') {
if (mode == 'on')
    return val >= min && val <= max
if (mode == 'within')
    return val > min && val < max
}

function range2(close,range,val) {
return val >= close - range && val <= close + range
}

