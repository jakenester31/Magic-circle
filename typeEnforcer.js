const pathFinder = (function(){
    var nesting = -1; // shared by all pathFinder calls
    /**
     * @param {object} iterable the (iterable) object to scan
     * @param {function} func the function to run on all (nested) children
     * @param {function} smartScan check if a child should be scanned
     * @returns {object} mutated iterable
     */
    return function innerPathFinder(iterable,func,smartScan) {
        if (typeof iterable != 'object')
            throw Error(`pathFinder is a recursive function for OBJECTS, primitives cannot be inputted`);
        nesting++;
        if (!nesting) iterable = [iterable];
        let keys = Object.keys(iterable);
        for (let i of keys) {
            const isObject = typeof iterable[i] == 'object' ? iterable[i].constructor.name : false;
            const methods = {iterable,i,isObject,nesting};
            if (typeof smartScan == 'function' && !smartScan(methods)) continue;
            if (typeof iterable[i] == 'object')
                iterable[i] = pathFinder(iterable[i],func,smartScan);
            if (typeof func == 'function')
                func(methods);
        }
        nesting--;
        return iterable
    }
}());

class enforcer {
    static parseRules(rulebook) {
        const types = new Map;
        pathFinder(rulebook, ({iterable,i}) => {
            if (iterable[i] === Array)
                if (!(iterable[+i + 1] instanceof Array))
                    iterable.splice(+i + 1,0,[]);
            if (iterable[i] instanceof Array)
                if (!(iterable[+i - 1] === Array)) {} //#r remove {}
                        // console.log('Array!');
                    // iterable.splice(+i - 1,0,Array);
            // console.log(iterable[i]);
        })
    }
}


class test {
    static rules = {
        a: [
            Number,[]
        ]
    }

    static { enforcer.parseRules(this.rules) }
} 