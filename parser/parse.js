class Parser {
    constructor() { return Parser }

    static notations = {
        // primitives
        'String':'Str',
        'Number':'Num',
        'Boolean':'Bol',
        // objects
        'Array':'Ary',
        'Object':'Obj',
        // 'Set':'Set',
        // 'Map':'Map',
        'Any':'Any'
    }

    static objects = [
        'Array',
        'Object'
    ]

    static ValidTypes = Object.entries(Parser.notations).flat();

    // Find key(s) by value
    static findKey(obj,val) { return Object.keys(obj).find( e => obj[e] === val ) }
    static findKeys(obj,val) { return Object.keys(obj).filter( e => obj[e] === val ) };

    static read(item) {
        if (item[0] == '/') {
            return {'tag':'', 'val':item.slice(1)}
        }
        var tag = '';
        for (let i of '!#') {
            if (item[0] == i) {
                item = item.slice(1);
                tag += i;
            }
        }
        return {'tag':tag,'val':item}
    }

    static parentContainer(item) { return item[0].map( e => (e.tag + e.val) || e ) }
    static parentIndex(item) { return Parser.parentContainer(item).indexOf(item[1]) }

    static parse(rules,constructor) {
        for (const x in rules) {
            // normalize
            let record = [];
            pathFinder(rules[x], (iterable,i,isobject) => {
                //#r PRIMITIVE
                if (!isobject) {
                    // Type enforcement
                    var item = iterable[i];
                    var tag = '';
                    if (item[0] == '!') {
                        item = item.slice(1);
                        tag += '!';
                    }
                    if (item[0] == '#') {
                        // get item data
                        item = item.slice(1);
                        tag += '#'

                        if (Parser.ValidTypes.includes(item)) {
                            // convert notation to full name
                            if (item.length === 3)
                                iterable[i] = tag + this.findKey(Parser.notations,item);
                        } else // invalid type deletion
                            record.push(['remove',iterable,i,`'${iterable[i]}' of property '${x}' in class '${constructor.name}' is not a valid type, make sure you spelled and capitalized it properly`])
                    }
                    // Array formatter
                    if (Parser.objects.includes(Parser.read(iterable[i]).val) && Parser.read(iterable[i]).tag == '#' && !(iterable[Number(i) + 1] instanceof Array))
                        record.push(['insert',iterable,Number(i) + 1,['#Any']]);
                }

                //#r OBJECT
                if(isobject) {
                    // Array formatter
                    if (iterable[i] instanceof Array) {
                        if (!(Parser.objects.includes(Parser.read(iterable[i - 1]).val) && Parser.read(iterable[i - 1]).tag == '#'))
                            record.push(['insert',iterable,i,'#Array']);
                        if (iterable[i].length === 0)
                            record.push(['insert',iterable[i],0,'#Any']);
                    }
                }

            }); //#r end of item by item function

            Parser.runRecord(record);

            // flatten/relation
            let nestedRules = [[[]]];
            let relation = []
            // record: parent child nesting
            pathFinder(rules[x], (iterable,i,isobject,nesting) => {
                if (!isobject) {
                    if (Parser.objects.includes(Parser.read(iterable[i]).val)) {
                        if (!nestedRules[nesting + 1])
                            nestedRules[nesting + 1] = []
                        nestedRules[nesting + 1].push([])
                        relation.push([[nestedRules[nesting].at(-1),iterable[i]],[nestedRules[nesting + 1],nestedRules[nesting + 1].at(-1)]])
                    } else
                        nestedRules[nesting].at(-1).push(iterable[i])
                }
            });


            let len = relation.length;

            let relationships = new Map;

            for (var i = 0; i < len; i++) {
                let item = relation.shift();
                // parent
                delete item[0][1].index
                if (!Parser.parentContainer(item[0]).includes(item[0][1])) {
                    item[0][0].push(Parser.read(item[0][1]));
                    item[0][0].at(-1).id = [];
                    relation.push([item[0][0].at(-1)])

                }
                const parent = item[0][0][Parser.parentIndex(item[0])];
                parent.id.push(i);

                const child = item[1][0][item[1][0].indexOf(item[1][1])];
                child.id = i;

                relationships.set(i,[parent,child])

            }

            console.log(relationships);

            globalThis.relationships = relationships;

            // remove contradictions

            // pathFinder(nestedRules, (iterable,i) => {
            //     if (iterable[i].constructor.name == 'Object') {
            //         let match = iterable.filter(
            //             e => {
            //                 return e.val == iterable[i].val && e !== iterable[i]
            //             }
            //         )

            //         if (!iterable[i].tag.includes('!') && match.length > 0) {
            //             for (let a in match) {
            //                 if (match[a].tag == '!' + iterable[i].tag ) {
            //                     record.push(['remove',iterable,i])
            //                     record.push(['remove',iterable,iterable.indexOf(match[a])])
            //                     console.warn(`'${iterable[i].tag + iterable[i].val}' contradicts with '${match[a].tag + match[a].val}' in property '${x}' of class '${constructor.name}'`)
            //                     break; // there can only ever be one contradiction
            //                 }
            //             }
            //         }
            //     }
            // }, (iterable,i) => {
            //     return iterable[i].constructor.name != 'Object'
            // })
            // Parser.runRecord(record);

            // console.log(nestedRules);


            // removing empty/unnecessary items
            // a is the nesting level, b is the ruleset, and c is the rule

            // for(let a = nestedRules.length - 1; a > -1; a--) {
            //     for(let b = nestedRules[a].length - 1; b > -1; b--) {
            //         for(let c = nestedRules[a][b].length - 1; c > -1; c--) {
            //             // remove unpaired array tags
            //             if (a == nestedRules.length - 1 && nestedRules[a][b][c].val == 'Array') {
            //                 console.warn(`unpaired object tag within property '${x}' of class '${constructor.name}'`)
            //                 nestedRules[a][b].splice(c,1);
            //                 continue;
            //             }
            //         }
            //         // remove empty rulesets
            //         if (nestedRules[a][b].length == 0) {
            //             console.warn(`empty ruleset within property '${x}' of class '${constructor.name}'`)
            //             nestedRules[a].splice(b,1);
            //             continue;
            //         }

            //     }
            //     // remove empty nesting levels
            //     if (nestedRules[a].length == 0) {
            //         console.warn(`empty nesting level within property '${x}' of class '${constructor.name}'`)
            //         nestedRules.splice(a,1);
            //         continue;
            //     }
            // }
            if (typeof nestedRules != 'undefined') {
                rules[x] = nestedRules;
                if (nestedRules.length == 0) {
                    delete rules[x];
                    console.warn(`ruleset container for property '${x}' of class '${constructor.name}' is empty`)
                }
            }
        } //#r for loop for rules
    } //#r end of parse func

    static parseAst(rules,constructor) {

        for (const x in rules) {

            // type enforcement / Array formatting / relationship setup
            pathFinder(rules[x], ({iterable,i,object}) => {
                console.log(`Any-${i}:`,iterable[i]);
                if (!object) {
                    // console.log(`p-${i}:`,iterable[i]);
                    // Type enforcement
                    let item = Parser.read(iterable[i]);
                    if (item.tag.includes('#')) {
                        if (Parser.ValidTypes.includes(item.val)) {
                            if (item.val.length === 3) // convert notation to full name
                                iterable[i] = item.tag + this.findKey(Parser.notations,item.val);
                        } else { // invalid type deletion
                            delete iterable[i]
                            console.warn(`'${iterable[i]}' of property '${x}' in class '${constructor.name}' is not a valid type, make sure you spelled and capitalized it properly`);
                        }
                    }
                    // ArrayTag formatter
                    if (Parser.objects.includes(item.val) && item.tag == '#' && !(iterable[Number(i) + 1] instanceof Array))
                        iterable.splice(Number(i) + 1,0,['#Any'])
                } else {
                    // ArrayLiteral formatter
                    if (iterable[i] instanceof Array) {
                        const old = Parser.read(iterable[i - 1]);
                        // console.log(`o-${i}:`,iterable[i]);
                        console.log('add?');
                        if (!(Parser.objects.includes(old.val) && old.tag == '#')) {
                            iterable.splice(i,0,'#Array');
                        }if (iterable[i].length === 0)
                            iterable[i].splice(0,0,'#Any')
                    }
                    if (object != 'Array')
                        console.warn(`Dictionary of property '${x}' in class '${constructor.name}' contains an Object. Objects are treated as Literals instead of rulesets- like Arrays`);
                }
            }, ({object}) => {
                // return true
                return object != 'Object';
            });

            // let relation = [];
            // pathFinder(rules[x], (iterable,i,o,nesting) => {
            //     const item = Parser.read(iterable[i])
            //     if (Parser.objects.includes(item.val) && item.tag == '#')
            //         relation.push([iterable,Number(i)])
            // }, (a,b,constructor) => {
            //     return constructor == 'Array';
            // })


            // relationships
            // if (true) {
            //     const len = relation.length;
            //     const parents = new Map;
            //     const record = new RecordList;
            //     for (var i = 0; i < len; i++) {
            //         const item = relation.shift();
            //         const read = Parser.read(item[0][item[1]]);

            //         if (!parents.has(item[0])) // containers
            //             parents.set(item[0],new Map);

            //         if (!parents.get(item[0]).has(read.val)) { // first parent tag of type in container
            //             parents.get(item[0]).set(read.val,read)
            //             let parent = item[0][item[1]] = read;
            //             parent.children = [];
            //         } else {
            //             record.remove(item[0],item[1]);
            //         }

            //         // cut/paste child into parent
            //         parents.get(item[0]).get(read.val).children.push([...new Set(item[0][item[1] + 1])])
            //         record.remove(item[0],item[1] + 1)

            //     }

            // record.run();

            // }
            rules[x] = [...new Set(rules[x])];

            // pathFinder(rules[x], (iterable,i) => {
            //     console.log(i,iterable[i]);
            // }, (iterable,i,constructor) => {
            //     console.log('open?',i,iterable);
            //     return true
            // })

            console.log(rules[x]);
        }
    }

    static validate(prop,val,rules) {
    
    }

    static newValidator(target) {
        return new Proxy(target,{
            get: (obj,prop) => {
                if (prop === '_target_')
                    return obj
                return Reflect.get(obj,prop)
            },

            set: (obj,prop,val) => {
                if (prop == '_target_')
                    throw TypeError("Cannot set '_target_' property as its a reserved property");
                // validate
                if (Object.keys(obj.constructor.rules).includes(prop))
                    Parser.validate(prop,val,obj.constructor.rules[prop]);
                // if valid run the setter for the prop
                return Reflect.set(obj,prop,val)
            }
        })
    }
} 

class test {
    constructor() {
        return Parser.newValidator(this);
    }
// add type tag corresponding to exclude val type
// add Any tag if exclude type
// delete parent when child deleted and vis versa
    static rules = {
        c:[
            '#Obj',['#Num','#Num'],'#Num',['#Str',['#Num']],['#Str','#Bol'],{a:1}
        ]
    }

    static initialize() {
        // Parser.parseAst(test.rules,test);
    }
} test.initialize();

const t = new test;
// a. = [123];

Object.defineProperties(Object.prototype,{
    entrify: { value: 
        function entrify (name,func) {
            return Object.fromEntries(Object.entries(this)[name](func))
        },
    },

    replace: { value: 
        function replace (obj) {
            if (this === obj)
                throw Error(`cannot replace object with itself`)
            if (Array.isArray(this))
                this.length = obj.length || 0;
            for (i of Object.keys(this))
                delete this[i];
            return Object.assign(this,obj)
        }
    }
})

Object.defineProperties(Array, {
    fillMap: {
        value: function fillMap(length,map) { return new Array(length).fill(0).map( map ) },
        enumerable:false,
        configurable:true
    }
})

Array.prototype.clearHoles = function clearHoles() {
    let temp = structuredClone(this);
    temp.length = 0;
    temp = this.entrify('filter', ([key]) => Object.keys(temp).includes(key) )
    this.replace( [...this].filter( e => e != undefined) );
    Object.assign(this,temp);
    return this;
}

function pathFinder(iterable,func,smartScan) {
    // splice compat
    delete iterable.splice;
    Object.defineProperties(iterable,{
        _splice_: {
            value: iterable.splice,
            enumerable:false,
            configurable:true
        },

        splice: {
            value: function(a,b,...c) {
                const result = iterable._splice_(a,b,...c); // the actual splice inputted
                iterable._splice_(a,0,...new Array(b)) // filler for deleted items
                if (c.length > 0) { // adding items
                    for (let x = 0; x < c.length; x++)
                        keys.push(keys.length) // add new keys at the end to account for shifting
                    keys.splice(a,c.length) // remove keys that now reference the new items
                    // console.log(keys);
                }
                if (b > 0) // deleting items
                    keys.splice(a, b,...new Array(Math.max(0, i - a + 1))) // filler for deleted items, (don't ask why there are 2 fillers, i forgot but they work so don't touch it) i forgot what b does here but it prevents infinite looping
                return result;
            },
            enumerable:false,
            configurable:true
        }
    })
    // delete compat
    const fakeIterable = new Proxy(iterable,{
        deleteProperty: function(obj,prop) {
            delete keys[prop];
            return Reflect.deleteProperty(obj,prop);
        }
    })
    // setup
    pathFinder.nesting = ++pathFinder.nesting || 0;
    if (pathFinder.nesting == 0) iterable = [iterable];
    typeof func != 'function' && ( func = () => {} );
    let x, i;
    const keys = Object.keys(iterable);
    // body
    for (x = 0, i = keys[x]; x < keys.length; x++, i = keys[x] ) {
        // setup & skip holes
        if (i == undefined) continue;
        const object = typeof iterable[i] == 'object' ? iterable[i].constructor.name : false;
        const data = {iterable:fakeIterable,directIterable:iterable, i, object, nesting:pathFinder.nesting};
        // run func and or iterate item
        if (typeof smartScan != 'function' || smartScan(data)) {
            func(data);
            if (typeof iterable[i] == 'object'){ // object
                iterable[i] = pathFinder(iterable[i],func,smartScan)
                if (Array.isArray(iterable[i])) // clear holes in arrays
                    iterable[i].clearHoles();
            }
        }
    }
    // finish
    pathFinder.nesting--;
    delete iterable.splice;
    delete iterable._splice_;
    return iterable
}


// ara = [
//     'Nest0',['Nest1',['Nest2']]
// ]

// pathFinder(ara, ({iterable,i}) => {
//     console.log(`A-${i}:`,iterable[i]);

//     if (Array.isArray(iterable[i]))
//         iterable.splice(i,0,'#Array')
// })

// ara2 = [0,1,'r2',3,['r4',5],'r6',7,8,9]


// pathFinder(ara2, ({iterable,i}) => {
//     if (iterable[i][0] == 'r') {
//         const save = iterable[i].slice(1)
//         console.log(iterable[i].slice(1));
//         iterable.splice(i,1,save)
//     }
// })

// console.log(ara2);


ara = [0,1,'r2',3,4,5,6,'r7',8,9]

let x,i, keys = Object.keys(ara);


Object.defineProperties(ara, {
    _splice_: {
        value:ara.splice,
        enumerable:false,
        configurable:true
    },

    splice: {
        value: function splice(a,b,...c) {
            if (b > 0) {
                for (let i = 0; i < b; i++)
                    keys.pop();
            }

            if (c.length > 0) {
                let i = 0;
                keys.push(Array.fillMap(c.length, () => Number(keys.at(-1)) + 1 ))
                console.log('keys',keys,keys.length);
                keys.splice(a,c.length)

            }


            ara._splice_(a,b,...c);
        },
        enumerable:false,
        configurable:true
    }
})

ara = new Proxy(ara,{
    get: function(obj,prop) {
        if (prop == '_target_')
            return obj
        return Reflect.get(obj,prop);
    },

    deleteProperty: function(obj,prop) {
        console.log('cut?');
        delete keys[prop];
        return Reflect.deleteProperty(obj,prop);
    }
})


for (x = 0, i = keys[x]; x < keys.length; x++, i = keys[x]) {
    console.log(ara[i]);
    if (ara[i] && ara[i][0] == 'r') {
        const save = ara[i].slice(1)
        ara.splice(Number(i),0,save)
        // delete ara[i]
    }
}

console.log(ara._target_.clearHoles());