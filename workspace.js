function getProp(target,prop) {
    return getComputedStyle($(target)).getPropertyValue(prop)
}

// const myWorker = new Worker(new URL('webworker.js',import.meta.url));
// myWorker.postMessage({
//     type:'start'
// })

var dpr = window.devicePixelRatio || 1;

const mainLoop = () => draw(true);
draw(true);

!function() {
    new ResizeObserver(() => {
        if (canvas.clientWidth <= 0 || !isFinite(canvas.clientWidth)) return;
        if (canvas.clientHeight <= 0 || !isFinite(canvas.clientHeight)) return;

        // save
        var oldX = canvas.width;
        var oldY = canvas.height;

        // adjust canvas size
        canvas.height = canvas.clientHeight;
        canvas.width = canvas.clientWidth;

        const scaleX = canvas.width / oldX;

        // consistent initial props
        if (workspace.scale == 'initial')
            workspace.scale = canvas.width / settings.workspace.initial.width / scaleX;

        // adjust workspace
        workspace.scale *= scaleX
        workspace.x *= scaleX;
        workspace.y = canvas.height / 2 - (oldY / 2 - workspace.y) * scaleX;

        // prevent single empty frame of canvas
        draw();
    }).observe(canvas)
}()

function draw(recurse = false) { // recurse = false
    // const delta = (performance.now() - time) / 1000 || 0
    // time = performance.now()
    // setup
    context.resetTransform();
    context.translate(workspace.x,workspace.y);
    context.scale(workspace.scale,workspace.scale);
    context.clearRect(-workspace.x / workspace.scale,-workspace.y / workspace.scale,doc.clientWidth / workspace.scale,doc.clientHeight / workspace.scale);
    context.strokeStyle = 'black';
    
    //#r TEMP
    context.lineWidth = 5 / workspace.scale;
    context.strokeStyle = 'red';

    // context.beginPath();
    //     context.moveTo(...AbsVector.new(0,0,'ab_top').anchor('top','center'))
    //     context.lineTo(...AbsVector.new(0,-10,'ab_bottom').anchor('bottom','center'))
    //     context.stroke();
    // context.closePath();

    // context.beginPath();
    //     context.moveTo(...AbsVector.new(0,0,'ab_left').anchor('center','left'))
    //     context.lineTo(...AbsVector.new(0,0,'ab_right').anchor('center','right'))
    //     context.stroke();
    // context.closePath();
    
    // context.strokeStyle = 'blue';

    // context.beginPath();
    //     context.moveTo(0,AbsVector.new(0,0,'of_top').y)
    //     context.lineTo(0,AbsVector.new(0,0,'of_bottom').anchor('bottom','left').y)
    //     context.stroke();
    // context.closePath();

    // context.beginPath();
    //     context.moveTo(AbsVector.new(0,0,'of_top').x,0)
    //     context.lineTo(AbsVector.new(0,0,'of_bottom').anchor('center','right').x,0)
    //     context.stroke();
    // context.closePath();

    // body
    context.fillStyle = 'black';
    context.fillRect(0,50,100,100);
    context.fillStyle = 'red';
    context.fillRect(100,50,100,100);
    context.fillStyle = 'green';
    context.fillRect(200,50,100,100);

    context.fillRect(400,50,100,100);
    context.fillRect(100,250,100,100);
    context.fillRect(300,450,100,100);

    // next frame
    if (recurse) requestAnimationFrame(mainLoop);
}

// transformation events
!function() {
    const cases = {0:moveNode, 1:moveWorkspace}
    var mouse = [0,0];
    mouse = [mouse,mouse];
    const active = [];

    canvas.addEventListener('mousedown', e => {
        if (active.length > 0) clear();
        if (Object.hasOwn(cases,e.button)) {
            mouse = [e.clientX - wrapper.offsetLeft,e.clientY - wrapper.offsetTop];
            mouse = [mouse,mouse];
            addEventListener('mousemove',cases[e.button])
            active.push(cases[e.button])
            if (e.button == 0) cases[e.button](e);
        }
        addEventListener('mouseup',clear);
    })

    function moveWorkspace(e) {
        updateMouse(e);
        workspace.x += mouse[1][0] - mouse[0][0];
        workspace.y += mouse[1][1] - mouse[0][1];
    }

    function moveNode(e) {
        updateMouse(e)
        let toWork = docToWork(...mouse[1],true);
        let toDo = workToDoc(...toWork,true);
        console.group('cords');
            console.log(toWork);
            console.log(mouse[1]);
        console.groupEnd();
    }

    function updateMouse(e) {
        // add new & pop old
        mouse.shift();
        mouse.push([e.clientX,e.clientY]);
        // offset
        mouse[1][0] -= wrapper.offsetLeft
        mouse[1][1] -= wrapper.offsetTop
        // mouse bounding
        for (var i = 0; i < 2; i++){
            const dim = canvas['client' + ['Width','Height'][i]];
            mouse[1][i] < 0 && (mouse[1][i] = 0);
            mouse[1][i] > dim && (mouse[1][i] = dim);
        }
    }

    function clear() {
        for (let i in active)
            removeEventListener('mousemove',active.shift())
        removeEventListener('mouseup',clear)
        mouse = [undefined,undefined]
        mouse = [mouse,mouse]
    }

    canvas.addEventListener('wheel', e => {
        if (e.ctrlKey)
            e.preventDefault();
        // mouse position
        const x = mouse[1][0] || e.clientX - wrapper.offsetLeft;
        const y = mouse[1][1] || e.clientY - wrapper.offsetTop;
        // transform workspace
        const old = workspace.scale;
        workspace.scale += (-e.deltaY / Math.abs(e.deltaY)) * workspace.scale / settings.workspace.scaleSensitivity;
        if (workspace.scale > settings.workspace.scaleBounds.max)
            workspace.scale = settings.workspace.scaleBounds.max;
        if (workspace.scale < settings.workspace.scaleBounds.min)
            workspace.scale = settings.workspace.scaleBounds.min;
        
        for (let i = 0; i < 2; i++)
            workspace[['x','y'][i]] -= ([x,y][i] - workspace[['x','y'][i]]) / old * (workspace.scale - old);
    }, {passive:false})
}()

// ui events
!function() {
    var offset;
    var minimum = 150;
    var state = false;
    const sideBar = $('#sidebar')
    const sideWrapper = $('#sidebar_wrapper')
    $('#sidebar_drag').addEventListener('mousedown', e => {
        offset = getProp('body','--set_sidebar_width').slice(0,-2) - e.clientX
        var pos = e.clientX + offset;
        if (pos > window.innerWidth) {
            offset -= pos - window.innerWidth;
        }
        addEventListener('mousemove', move)
        addEventListener('mouseup',clear)
    })

    function move(e) {
        let pos = e.clientX + offset;
        if (pos < minimum / 2) {
            pos = 0;
            sideWrapper.setAttribute('state',false);
            state = false;
        } else {
            if (pos < minimum) pos = minimum;
            if (!state) sideWrapper.setAttribute('state',true);
            state = true;        
        }
        if (pos > window.innerWidth) pos = window.innerWidth; // technically this does nothing as the resizeObserver will always make sure its smaller than the window
        $('body').style.setProperty('--set_sidebar_width',pos + 'px')
    }

    function clear() {
        removeEventListener('mousemove',move);
        removeEventListener('mouseup',clear)
    }

    new ResizeObserver(() => {
        if (sideBar.clientWidth >= window.innerWidth)
            if (window.innerWidth > 150)
                $('body').style.setProperty('--set_sidebar_width',window.innerWidth + 'px');
            else $('body').style.setProperty('--set_sidebar_width','150px');
    }).observe(sideBar)
}()

!function() {
    document.querySelector('#header').addEventListener('mousedown', e => {
        addEventListener('mousemove',updateHeader)
        addEventListener('mouseup',clearHeader)
    })

    function updateHeader(e) {
        $('body').style.setProperty('--header_height',e.clientY + 50 + 'px')
    }

    function clearHeader() {
        removeEventListener('mousemove',updateHeader);
        removeEventListener('mouseup',clearHeader);
    }
} //#r Test header size, Turned Off

/**
 * @param {boolean} plain false: return array, true: return plain object
 * @returns {[number,number] | {x:number,y:number}} the coordinate in the workspace corresponding to the given point in the document
 */
function docToWork(x,y,plain = false) {
    var res = [(x - workspace.x) / workspace.scale, (y - workspace.y) / workspace.scale];
    if (plain) return res;
    return {x: res[0], y: res[1] };
}
/**
 * @description This is the inverse of docToWork
 * @param {boolean} plain false: return array, true: return plain object
 * @returns {[number,number] | {x:number,y:number}} the coordinate in the document corresponding to the given point in the canvas
 */
function workToDoc(x,y,plain = false) {
    var res = [ x * workspace.scale + workspace.x, y * workspace.scale + workspace.y];
    if (plain) return res;
    return {x: res[0], y: res[1]};
}