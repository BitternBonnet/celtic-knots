// Presets
var designer_w = 5;
var designer_l = 2;
var default_intersection = "diagonal";
var min_w = 2;
var max_w = 8;
var max_l = 10;
var period = 3;
var designRepeats = 1;
var showPeriod = true;
var maxRepeatsAllowed = 1000;

// logging
var logCMerge = false;
var logGMerge = true;
var logDMerge = false;
var logFlatten = false;
var logStrandAssignment = false;

// colors
var colors = [
    { "label": "red", "hex": "#FF0000", "i": 0 },
    { "label": "green", "hex": "#00FF00", "i": 1 },
    { "label": "blue", "hex": "#0000FF", "i": 2 },
    { "label": "black", "hex": "#000000", "i": 3 },
    { "label": "yellow", "hex": "#FFFF00", "i": 4 },
    { "label": "cyan", "hex": "#00FFFF", "i": 5 },
    { "label": "magenta", "hex": "#FF00FF", "i": 6 },
    { "label": "white", "hex": "#FFFFFF", "i": 7 },
    { "label": "maroon", "hex": "#880000", "i": 8 },
    { "label": "orange", "hex": "#FF8800", "i": 9 },
    { "label": "pink", "hex": "#FF0088", "i": 10 },
    { "label": "cobalt", "hex": "#0088FF", "i": 11 },
    { "label": "gray", "hex": "#888888", "i": 12 },
    { "label": "forest", "hex": "#008800", "i": 13 },
    { "label": "coral", "hex": "#FF8888", "i": 14 },
    { "label": "lightgreen", "hex": "#88FF88", "i": 15 },
    { "label": "periwinkle", "hex": "#8888FF", "i": 16 },
    { "label": "midnight", "hex": "#000088", "i": 17 },
    { "label": "teal", "hex": "#00AAAA", "i": 18 },
]

// Locate Designer Page Elements
var designer_dim_length = document.getElementById("dimensions-length-count");
var designer_dim_width = document.getElementById("dimensions-width-count");
designer_dim_length.innerHTML = designer_l;
designer_dim_width.innerHTML = designer_w;
document.getElementById("dimensions-length-minus").addEventListener("click", (e) => { changeSizeOfDesignerGrid("l", "-") });
document.getElementById("dimensions-length-plus").addEventListener("click", (e) => { changeSizeOfDesignerGrid("l", "+") });
document.getElementById("dimensions-width-minus").addEventListener("click", (e) => { changeSizeOfDesignerGrid("w", "-") });
document.getElementById("dimensions-width-plus").addEventListener("click", (e) => { changeSizeOfDesignerGrid("w", "+") });

var designer_grid = document.getElementById("input-grid");
var di_grid = [];

// Locate Renderer Page Elements
var renderer_grid = document.getElementById("output-grid");
var ri_grid = [];

var rendererPeriod = document.getElementById("simple-period-count");
var rendererPeriodToggle = document.getElementById("rough-show-period")
rendererPeriod.innerHTML = period;
document.getElementById("simple-period-minus").addEventListener("click", (e) => { changePeriod("-") });
document.getElementById("simple-period-plus").addEventListener("click", (e) => { changePeriod("+") });
document.getElementById("rough-show-period").addEventListener("click", (e) => { toggleShowPeriod() });
document.getElementById("colorized-calculate-button").addEventListener("click", (e) => { calculateStrands() });
document.getElementById("design-minus").addEventListener("click", (e) => { changeDesignRepeats("-") });
document.getElementById("design-plus").addEventListener("click", (e) => { changeDesignRepeats("+") });

var ci_grid = [];
var colorized_renderer_grid = document.getElementById("colorized-output-grid");

var strandsMap;
var originalStrands;
var originalStrandsLength;
var strandIndex;
var rowIndex;
var uniqueStrands;
var colorIndex;

var currentDesignLength;

// Onload
onload = function () {
    createDesignerGrid();
    createRendererGrid();
}

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// Create Grid 
function createDesignerGrid() {
    var newGrid = "";
    for (let l = 0; l < designer_l; l++) {
        var newRow = "";
        var newRowValues = [];

        for (let w = 0; w < designer_w; w++) {
            newRowValues.push(default_intersection);
            newRow += `<div id="designer-grid-${w}-${l}" class="designer-grid-tile"><img src="./intersection/${default_intersection}.svg"></div>`
        }

        di_grid.push(newRowValues)
        newGrid += `<div class="designer-grid-row">${newRow}</div>`
    }

    designer_grid.innerHTML = newGrid;
    assignEventListenersToGrid();
}

// Update Grid 
function updateDesignerGrid() {
    var newGrid = "";

    for (let l = 0; l < designer_l; l++) {
        var newRow = "";
        for (let w = 0; w < designer_w; w++) {
            newRow += `<div id="designer-grid-${w}-${l}" class="designer-grid-tile"><img src="./intersection/${di_grid[l][w]}.svg"></div>`
        }

        newGrid += `<div class="designer-grid-row">${newRow}</div>`
    }

    designer_grid.innerHTML = newGrid;
    assignEventListenersToGrid();
}

function assignEventListenersToGrid() {
    for (let l = 0; l < designer_l; l++) {
        for (let w = 0; w < designer_w; w++) {
            document.getElementById(`designer-grid-${w}-${l}`)
                .addEventListener("click", (e) => toggleDesignerGridIntersectionType(w, l));
        }
    }
}

function toggleDesignerGridIntersectionType(w, l) {
    var current = di_grid[l][w];
    var newIntersection;

    switch (current) {
        case "diagonal":
            newIntersection = "grainwise";
            break;
        case "grainwise":
            newIntersection = "crossgrainwise";
            break;
        default:
            newIntersection = "diagonal";
    }

    di_grid[l][w] = newIntersection;
    document.getElementById(`designer-grid-${w}-${l}`).innerHTML = `<img src="./intersection/${newIntersection}.svg"></div>`;

    createRendererGrid();
}

// Change Size of Grid
function changeSizeOfDesignerGrid(dimension, direction) {
    if (dimension == "w" && direction == "-" && designer_w > min_w) {
        designer_w--;
        designer_dim_width.innerHTML = designer_w;

        for (let l = 0; l < designer_l; l++) {
            di_grid[l].pop();
        }
        updateDesignerGrid();
    }
    else if (dimension == "w" && direction == "+" && designer_w < max_w) {
        designer_w++;
        designer_dim_width.innerHTML = designer_w;

        for (let l = 0; l < designer_l; l++) {
            di_grid[l].push(default_intersection);
        }
        updateDesignerGrid();
    }
    else if (dimension == "l" && direction == "-" && designer_l > 1) {
        designer_l--;
        designer_dim_length.innerHTML = designer_l;

        di_grid.pop();
        updateDesignerGrid();
    }
    else if (dimension == "l" && direction == "+" && designer_l < max_l) {
        designer_l++;
        designer_dim_length.innerHTML = designer_l;

        var newRow = []
        for (let w = 0; w < designer_w; w++) {
            newRow.push(default_intersection);
        }
        di_grid.push(newRow);
        updateDesignerGrid();
    }

    createRendererGrid();
}


/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

function createRendererGrid() {
    ri_grid = [];
    var newGrid = "";

    for (let l = 0; l < designer_l * period; l++) {
        var newRow = "";
        var newRowValues = [];

        for (let w = 0; w <= designer_w; w++) {
            var knotCross = decideKnotCross(w, l);

            newRowValues.push(knotCross);
            newRow += `<div id="renderer-grid-${w}-${l}" class="renderer-grid-tile">${getKnotCrosses(knotCross[0], knotCross[1])}</div>`
        }

        ri_grid.push(newRowValues)

        var periodStyle = "";
        var periodGroup = (Math.floor(l / designer_l) % 2)
        if (showPeriod && periodGroup) periodStyle = "shaded";

        newGrid += `<div class="renderer-grid-row ${periodStyle}">${newRow}</div>`
    }

    renderer_grid.innerHTML = newGrid;
}

function decideKnotCross(w, l) {
    var patternL = l % designer_l;
    var patternLOffset = (l + 1) % designer_l;

    if (w == 0) {
        var lStr = `L${mapIntersectionToLetter(di_grid[patternLOffset][w])}${mapIntersectionToLetter(di_grid[patternL][w])}`;
        return [null, lStr];
    }


    if (w == designer_w) {
        var rStr = `R${mapIntersectionToLetter(di_grid[patternLOffset][w - 1])}${mapIntersectionToLetter(di_grid[patternL][w - 1])}`;
        return [rStr, null];
    }

    var vStr = `V${mapIntersectionToLetter(di_grid[patternL][w - 1])}${mapIntersectionToLetter(di_grid[patternLOffset][w])}`;
    var aStr = `A${mapIntersectionToLetter(di_grid[patternLOffset][w - 1])}${mapIntersectionToLetter(di_grid[patternL][w])}`;
    return [vStr, aStr]
}

function mapIntersectionToLetter(intersection) {
    switch (intersection) {
        case "crossgrainwise":
            return "C"
        case "grainwise":
            return "G"
        case "diagonal":
        default:
            return "D"
    }
}

function changePeriod(direction) {
    if (direction == "+") period += 1
    else if (direction == "-" && period > 1) period -= 1

    rendererPeriod.innerHTML = period;
    createRendererGrid();
}

function changeDesignRepeats(direction) {
    if (direction == "+") designRepeats += 1
    else if (direction == "-" && designRepeats > 1) designRepeats -= 1
    
    document.getElementById("design-count").innerHTML = designRepeats;
    adjustToDisplayDesignRepeats();
}

function toggleShowPeriod() {
    showPeriod = !showPeriod

    if (showPeriod) rendererPeriodToggle.innerHTML = "Hide Pattern Segments";
    else rendererPeriodToggle.innerHTML = "Show Pattern Segments";

    createRendererGrid();
}

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

function calculateStrands() {
    document.getElementById("color-settings").innerHTML = ""

    // reset variables
    strandsMap = []
    originalStrands = [];
    originalStrandsLength = designer_w * 2;
    strandIndex = 0;
    rowIndex = 0;
    uniqueStrands = {};
    colorIndex = 0;

    // Do first iteration of pattern
    addRepOfPattern();
    findUniqueStrands();

    // Locate and describe endpoints
    var endpoints = findEndpoints();
    console.log(endpoints)

    // Calculate Strand lengths
    var strandLengths = findAllStrandLengths(endpoints);
    var lengthsList = Object.values(strandLengths)

    // Do further iterations of pattern
    var lcm = lcmFromList(lengthsList) ?? 1;
    currentDesignLength = lcm;
    var furtherRepeats = lcm - 1;
    
    console.log(`lcm(${lengthsList.join(',')}) - 1 = ${furtherRepeats}`)
    for (var r = 0; (r < furtherRepeats) && (r < maxRepeatsAllowed); r++) {
        addRepOfPattern();
    }

    // Join at top and bottom
    joinAllEdgeStrands(endpoints, lcm);

    // Flatten everything 
    for (var s = 0; s < strandsMap.length; s++) {
        flattenStrand(s)
    }

    // Render output
    createColorControls();
    createRendererColorizedGrid(strandsMap);
    
    resetDesignRepeatControls();
}

function joinAllEdgeStrands(endpoints, lcm) {
    // find the endpoint strands in the first row of the pattern
    var headStrands = [];
    for (var i = 0; i < originalStrandsLength; i++) {
        var attemptTrace = traceStrand(endpoints, i, "high");

        if (!attemptTrace) {
            continue;
        }

        headStrands.push(i)
    }

    var pastLinks = []
    for (var i in headStrands) {
        var hs = headStrands[i];

        if (pastLinks.includes(flattenStrand(hs))) {
            continue;
        }

        var currentLinks = joinEdgeStrandsAtTop(hs, endpoints, lcm)

        currentLinks.forEach(link => {
            pastLinks.push(link);

            var fsl = flattenStrand(link);
            console.log(`${hs}: link ${link} => ${fsl} = ${hs}`)

            var fsl = flattenStrand(link);
            if (fsl > hs) strandsMap[fsl] = hs;
            else strandsMap[hs] = fsl;
        })

        joinEdgeStrandsAtBottom();
    }
}

function joinEdgeStrandsAtBottom() {
    var bottomStrands = strandsMap.slice(strandsMap.length - originalStrandsLength);
    for (var s = 0; s < originalStrandsLength; s++) {
        var strand = bottomStrands[s]
        var strandIndex = strandsMap.length - originalStrandsLength + s;

        // calculate top index
        var topIndex = calculateTopStrandToMatchBottom(s)
        console.log(`${s}: connects to ${topIndex}`)

        // join together 
         console.log(`${strandIndex}: ${topIndex} =?= ${strand}, ${strandsMap[topIndex]} =?= ${strandsMap[strand]}`)
        if(topIndex != -1 && topIndex != strand){
            strandsMap[strand] = topIndex;
        }

    }
}

function calculateTopStrandToMatchBottom(index) {
    // determine slant
    var slantType = "V";
    if (index % 2 == 0) slantType = "A";

    if (index == 0) slantType = "L";
    if (index + 1 == originalStrandsLength) slantType = "R";

    // determine intersections
    var topIntersectionType = di_grid[di_grid.length - 1][Math.floor(index / 2)];
    var bottomIntersectionType;
    switch (slantType) {
        case "V":
            bottomIntersectionType = di_grid[0][Math.floor(index / 2) + 1];
            break;
        case "A":
            bottomIntersectionType = di_grid[0][Math.floor(index / 2) - 1];
            break;
        case "L":
        case "R":
            bottomIntersectionType = di_grid[0][Math.floor(index / 2)];
            break;
    }
    console.log(`${index}: ${topIntersectionType} to ${bottomIntersectionType}, ${slantType}`)

    switch (bottomIntersectionType) {
        case "crossgrainwise":
            return -1;
        case "grainwise":
            switch (slantType) {
                case "V":
                    return index + 1;
                case "A":
                    return index - 1;
                case "L":
                case "R":
                    return index;
            }
        case "diagonal":
            switch (slantType) {
                case "V":
                    return index + 2;
                case "A":
                    return index - 2;
                case "L":
                    return index + 1;
                case "R":
                    return index - 1;
            }
    }
}

function joinEdgeStrandsAtTop(startingPosition, endpoints, lcm) {
    var currentAspect = 'high';
    var currentPosition = startingPosition;

    var frame = 0;
    var links = [];

    // trace strand to the end
    do {
        var oldPosition = currentPosition;
        var oldAspect = currentAspect;

        var traced = traceStrand(endpoints, currentPosition, currentAspect);
        currentPosition = traced["position"];
        currentAspect = traced["aspect"];

        var isInflection = (oldAspect == currentAspect);

        var preswitchAspect = currentAspect
        switch (currentAspect) {
            case "high":
                frame++;
                currentAspect = "low"
                break;
            case "low":
                frame--;
                currentAspect = "high"
                break;
        }

        console.log(`${startingPosition}: ${oldPosition}${oldAspect} to ${currentPosition}${preswitchAspect}. Is inflection? ${isInflection} Frame ${Math.abs(frame) % lcm} `)
        console.log(`Math.abs(frame) ${Math.abs(frame)} mod lcm ${lcm} = ${Math.abs(frame) % lcm}`)

        var onFrameEdge = (Math.abs(frame) % lcm == 0);

        if (isInflection && preswitchAspect == "low" && onFrameEdge) {
            links.push(currentPosition)
            links.push(oldPosition)
        }
    } while (!(currentPosition == startingPosition && currentAspect == "high"));

    console.log(`${startingPosition}: links [${links.join(",")}]`);
    return links;
}

function findAllStrandLengths(endpoints) {
    var strandLengths = {};

    // find the traceable strands in the first row of the pattern
    var headStrands = [];
    for (var i = 0; i < originalStrandsLength; i++) {
        var attemptTrace = traceStrand(endpoints, i, "high");
        if (!attemptTrace) {
            continue;
        }
        headStrands.push(i)
    }
    console.log(headStrands)

    for (var i in headStrands) {
        var hs = headStrands[i];
        console.log(`${hs}: strandsMap ${strandsMap[hs]}`)
        var length = calculateStrandLength(hs, endpoints)

        strandLengths[hs] = length;
    }

    return strandLengths;
}

function calculateStrandLength(startingPosition, endpoints) {
    var currentAspect = 'high';
    var currentPosition = startingPosition;

    var lowCount = 0;
    var highCount = 0;

    var frame = 0;
    var minFrame = lowCount;
    var maxFrame = highCount;

    // trace strand to the end
    do {
        var prevAspect = currentAspect;

        var traced = traceStrand(endpoints, currentPosition, currentAspect);
        currentPosition = traced["position"];
        currentAspect = traced["aspect"];

        switch (currentAspect) {
            case "high":
                highCount++;

                if (prevAspect != currentAspect) frame++;
                if (frame > maxFrame) maxFrame = frame;

                currentAspect = "low";
                break;
            case "low":
                lowCount++;

                if (prevAspect != currentAspect) frame--;
                if (frame < minFrame) minFrame = frame;

                currentAspect = "high";
                break;
        }

        //console.log(`${startingPosition}: End at ${highCount}/${lowCount}; frame ${frame} extremes ${minFrame} to ${maxFrame}`)

    } while (!(currentPosition == startingPosition && currentAspect == "high"));

    // set strand length
    var sl = Math.abs(maxFrame - minFrame);
    if (highCount == lowCount) sl++; // loop case, add extra space

    if (sl <= 0) {
        console.warn(`${startingPosition}: STRAND LENGTH WAS NOT POSITIVE, OVERRIDING ${sl} TO 1`)
        sl = 1;
    }

    //console.log(`${startingPosition}: ${highCount}/${lowCount}; frame ${frame} (${maxFrame} to ${minFrame}) => sl ${sl}`)
    return sl;
}

function traceStrand(endpoints, position, aspect) {
    for (var endpointIndex in endpoints) {
        var ep = endpoints[endpointIndex];

        // check 0th element
        //console.log(`checking 0th: ${ep[0]["position"]}${ep[0]["aspect"]} =?= ${position}${aspect}`);
        if (ep[0]["position"] == position && ep[0]["aspect"] == aspect) {
            return ep[1]
        }

        // check 1st element
        //console.log(`checking 1st: ${ep[1]["position"]}${ep[1]["aspect"]} =?= ${position}${aspect}`)
        if (ep[1]["position"] == position && ep[1]["aspect"] == aspect) {
            return ep[0]
        }
    }
}

function findEndpoints() {
    var endpoints = {};

    // find high endpoints
    for (var s = 0; s < originalStrandsLength; s++) {
        // because of rowindex iteration, will return to the first row's intersections
        var topIntersectionType = di_grid[rowIndex % designer_l][Math.floor(s / 2)];
        var bottomIntersectionType = di_grid[(rowIndex + 1)% designer_l][Math.floor(s / 2)];

        // if (originalStrandsLength == 2 && s == 1 && bottomIntersectionType == "crossgrainwise"){
        //     console.log(s)
        //     var strandHead = 0;
        //     if (strandsMap[s] == -1) strandHead = s;

        //     if (endpoints[strandHead] != undefined) {
        //         endpoints[strandHead].push({ "position": s, "aspect": "high" })
        //     } else {
        //         endpoints[strandHead] = [{ "position": s, "aspect": "high" }]
        //     }
        //     console.log(strandHead)

        // } 
        if (topIntersectionType != "crossgrainwise") {
            var strandHead = strandsMap[s];
            if (strandsMap[s] == -1) strandHead = s;

            if (endpoints[strandHead] != undefined) {
                endpoints[strandHead].push({ "position": s, "aspect": "high" })
            } else {
                endpoints[strandHead] = [{ "position": s, "aspect": "high" }]
            }
        } 
    }

    // find low endpoints
    for (var s = 0; s < originalStrandsLength; s++) {
        // because of rowindex iteration, will return to the first row's intersections
        var bottomIntersectionType = di_grid[rowIndex % designer_l][Math.floor(s / 2)];

        var intersection = s;

        if (s % 2 == 0) {
            intersection++;
        } else {
            intersection--;
        }

        strandIndex = (rowIndex) * originalStrandsLength + intersection; // mock new index
        // if (originalStrandsLength == 2 && s == 1 && bottomIntersectionType == "crossgrainwise"){
        //     strandHead = 

        // } else 
            if (bottomIntersectionType != "crossgrainwise") {
            // determine slant
            var slantType = "V";
            if (intersection % 2 == 0) slantType = "A";

            if (intersection == 0) slantType = "L";
            if (intersection + 1 == originalStrandsLength) slantType = "R";

            // determine above strand
            var aboveStrand = findAboveStrand(slantType, bottomIntersectionType, intersection, strandIndex);
            strandHead = strandsMap[aboveStrand];
            if (strandsMap[aboveStrand] == -1) strandHead = aboveStrand;

            // add to endpoints
            if (endpoints[strandHead]) {
                endpoints[strandHead].push({ "position": intersection, "aspect": "low" })
            } else {
                endpoints[strandHead] = [{ "position": intersection, "aspect": "low" }]
            }

            console.log(`${s} (${strandIndex})=> at intersection: ${intersection}/part of strand ${strandHead}, color ${uniqueStrands[strandHead]["hex"]}`)
        }

    }

    return endpoints;
}

function addRepOfPattern(logging = false) {
    do {
        // ADD
        if (logging) console.log("ADD")
        for (var s = 0; s < originalStrandsLength; s++) {
            strandsMap.push(-1); // tree head
        }

        for (var s = 0; s < originalStrandsLength; s++) {
            strandIndex = rowIndex * originalStrandsLength + s;

            // determine slant
            var slantType = "V";
            if (s % 2 == 0) slantType = "A";

            if (s == 0) slantType = "L";
            if (s + 1 == originalStrandsLength) slantType = "R";

            // determine intersections
            var topIntersectionType = di_grid[rowIndex % designer_l][Math.floor(s / 2)];
            var bottomIntersectionType;
            switch (slantType) {
                case "V":
                    bottomIntersectionType = di_grid[(rowIndex + 1) % designer_l][Math.floor(s / 2) + 1];
                    break;
                case "A":
                    bottomIntersectionType = di_grid[(rowIndex + 1) % designer_l][Math.floor(s / 2) - 1];
                    break;
                case "L":
                case "R":
                    bottomIntersectionType = di_grid[(rowIndex + 1) % designer_l][Math.floor(s / 2)];
                    break;
            }

            // find the "above"  and "beside" strands
            var besideResults = findBesideStrand(slantType, topIntersectionType, bottomIntersectionType, s, strandIndex);
            var strandAbove = -1;
            var strandBeside = -1;

            if (besideResults[0] != -1) strandBeside = besideResults[0];
            if (besideResults[1] != -1) strandAbove = besideResults[1];

            if (strandAbove == -1) {
                var aboveResults = findAboveStrand(slantType, topIntersectionType, s, strandIndex);
                if (aboveResults != -1) strandAbove = aboveResults;
            }

            if (logging) console.log(`row ${rowIndex}, strand ${s}: strand index ${strandIndex} with a ${slantType} slant from ${topIntersectionType} (${strandAbove}) top to ${bottomIntersectionType} bottom (${strandBeside})`)


            // connect to strands above and beside
            if (strandBeside != -1 && strandAbove == -1) {
                if (logging) console.log(`row ${rowIndex}, strand ${s}: strand index ${strandIndex} is joining strandBeside ${strandBeside}`);
                strandsMap[strandIndex] = strandBeside;
            } else if (strandBeside == -1 && strandAbove != -1) {
                if (logging) console.log(`row ${rowIndex}, strand ${s}: strand index ${strandIndex} is joining strandAbove ${strandAbove}`);
                strandsMap[strandIndex] = strandAbove;
            } else if (strandBeside != -1 && strandAbove != -1) {
                // find head of strand above
                var strandAboveFlat = flattenStrand(strandAbove);
                if (strandAboveFlat == -1) strandAboveFlat = strandAbove;

                // find head of strand beside
                var strandBesideFlat = flattenStrand(strandBeside);
                if (strandBesideFlat == -1) strandBesideFlat = strandBeside;
                if (logging) console.log(`row ${rowIndex}, strand ${s}: strand index ${strandIndex} is beside ${strandBeside} (head ${strandBesideFlat}) and below ${strandAbove} (head ${strandAboveFlat})`);

                // join trees
                if (strandBesideFlat < strandAboveFlat) {
                    strandsMap[strandIndex] = strandBeside;
                    strandsMap[strandAboveFlat] = strandBesideFlat;
                    if (logging) console.log(`row ${rowIndex}, strand ${s}: strand index ${strandIndex} is joining strandAbove ${strandAbove} and strandAbove is joining strandBesideFlat ${strandBesideFlat}`);
                } else if (strandAboveFlat < strandBesideFlat) {
                    strandsMap[strandIndex] = strandAbove;
                    strandsMap[strandBesideFlat] = strandAboveFlat;
                    if (logging) console.log(`row ${rowIndex}, strand ${s}: strand index ${strandIndex} is joining strandBeside ${strandBeside} and strandBeside is joining strandAboveFlat ${strandAboveFlat}`);
                } else { // both are defined, and they are the same => loop. pick either and it is fine
                    strandsMap[strandIndex] = strandAbove;
                    if (logging) console.log(`row ${rowIndex}, strand ${s}: strand index ${strandIndex} is joining strandAbove (loop case)`);
                }
            }
        }

        if (logging) console.log(strandsMap.join(','))

        // ITERATE
        if (logging) console.log("ITERATE")

        strandIndex += originalStrandsLength;
        rowIndex++;
        var isEndOfPattern = (rowIndex % designer_l == 0);
    } while (!isEndOfPattern);

    // Flatten All 
    for (var s = 0; s < strandsMap.length; s++) {
        flattenStrand(s);
    }
    if (logging) console.log(strandsMap.join(','))
}

function findAboveStrand(slantType, topIntersectionType, s, strandIndex) {
    var strandAbove = -1;

    if (rowIndex > 0) {
        if (topIntersectionType == "diagonal") {
            switch (slantType) {
                case "V":
                    if (s == 1) { // left edge case
                        strandAbove = strandIndex - originalStrandsLength - 1
                    } else {
                        strandAbove = strandIndex - originalStrandsLength - 2
                    }
                    break;
                case "A":
                    if (s + 2 == originalStrandsLength) { // right edge case
                        strandAbove = strandIndex - originalStrandsLength + 1;
                    } else {
                        strandAbove = strandIndex - originalStrandsLength + 2;
                    }
                    break;
                case "L":
                    if (originalStrandsLength == 2) { // narrow case
                        strandAbove = strandIndex - 1;
                    } else {
                        strandAbove = strandIndex - originalStrandsLength + 2;
                    }
                    break;
                case "R":
                    if (originalStrandsLength == 2) { // narrow case
                        strandAbove = strandIndex - originalStrandsLength - 1
                    } else {
                        strandAbove = strandIndex - originalStrandsLength - 2;
                    }
                    break;
            }
        } else if (topIntersectionType == "grainwise") {
            switch (slantType) {
                case "V":
                    strandAbove = strandIndex - originalStrandsLength + 1
                    break;
                case "A":
                    strandAbove = strandIndex - originalStrandsLength - 1;
                    break;
                case "L":
                case "R":
                    strandAbove = strandIndex - originalStrandsLength;
                    break;
            }
        }
    }

    return strandAbove;
}

function findBesideStrand(slantType, topIntersectionType, bottomIntersectionType, s, strandIndex) {
    // find the "beside" strand
    var strandBeside = -1;
    var strandAbove = -1;

    if (slantType == "V" && topIntersectionType == "crossgrainwise") {
        strandBeside = strandIndex - 1;
    } else if (slantType == "A" && bottomIntersectionType == "crossgrainwise") {
        strandBeside = strandIndex - 3;
        if (s == 2) {// left edge case 
            strandBeside = strandIndex - 2;
        }
    } else if (slantType == "R" && bottomIntersectionType == "crossgrainwise" && topIntersectionType == "crossgrainwise") {
        strandBeside = strandIndex - 2;
        strandAbove = strandIndex - 1;
    } else if (slantType == "R" && bottomIntersectionType == "crossgrainwise") {
        strandBeside = strandIndex - 2;
    } else if (slantType == "R" && topIntersectionType == "crossgrainwise") {
        strandBeside = strandIndex - 1;
    }

    var results = [strandBeside, strandAbove];
    return results;
}

function flattenStrand(index, logging = false) {
    if (logging) console.log(`Flattening strand ${index}`)
    while (strandsMap[index] != -1 && strandsMap[strandsMap[index]] != -1) {
        if (logging) console.log(`Flattening strand ${index} - current si ${strandsMap[index]}`)
        if (strandsMap[index] == strandsMap[strandsMap[index]]) {
            //console.log(`Encountered a loop at ${index}: map index ${strandsMap[index]}, row ${index % originalStrandsLength}`)
            break;
        }
        strandsMap[index] = strandsMap[strandsMap[index]];
    }
    if (logging) console.log(`Flattening strand ${index} - final strand ${strandsMap[index]}`)
    return strandsMap[index];
}

function lcmFromList(multList) {
    multList.sort((a, b) => b - a);

    var result = multList[0];
    for (var m = 1; m < multList.length; m++) {
        var multiple = multList[m];
        result = lcm(result, multiple)
    }
    return result;
}

function lcm(a, b) {
    return a * b / gcd(a, b);
}

function gcd(a, b) {
    if (a == 0) return b
    if (b == 0) return a

    if (b > a) return gcd(a, b % a);
    if (a > b) return gcd(a % b, b);

    return a;
}

function findUniqueStrands(start = 0, end = strandsMap.length) {
    // Find unique strands
    for (let s = start; s < end; s++) {
        if (strandsMap[s] == -1 || strandsMap[s] == s) {
            uniqueStrands[s] = colors[colorIndex];
            colorIndex = (colorIndex + 1) % colors.length;

            strandsMap[s] = s; // set head of each tree to itself
        }
    }

    console.warn(uniqueStrands);
}

function createRendererColorizedGrid(strandsMap) {
    var newGrid = "";
    for (let l = 0; l < strandsMap.length / (designer_w * 2); l++) {
        var newRow = "";

        for (let w = 0; w <= designer_w; w++) {
            var thisTile = l * designer_w * 2 + w * 2
            var vS = null;
            var aS = null;
            var uS = null;
            var lS = null;

            if (w > 0) {
                vS = thisTile - 1;
                uS = thisTile - 2;
            }

            if (w < designer_w) {
                aS = thisTile;
                lS = thisTile + 2;
                if (w * 2 + 2 >= designer_w * 2) lS--;
            }

            if (uniqueStrands[strandsMap[aS]] != undefined) var aColor = uniqueStrands[strandsMap[aS]]['hex'].substring(1);
            if (uniqueStrands[strandsMap[vS]] != undefined) var vColor = uniqueStrands[strandsMap[vS]]['hex'].substring(1);
            if (uniqueStrands[strandsMap[uS]] != undefined) var uColor = uniqueStrands[strandsMap[uS]]['hex'].substring(1);
            if (uniqueStrands[strandsMap[lS]] != undefined) var lColor = uniqueStrands[strandsMap[lS]]['hex'].substring(1);

            if (logStrandAssignment) console.log(`Strands V: ${vS} (${strandsMap[vS]}), A: ${aS} (${strandsMap[aS]}), U: ${uS} (${strandsMap[uS]}), L: ${lS} (${strandsMap[lS]})`)
            var knotCross = decideKnotCross(w, l);
            var knotCrossSVG = getKnotCrosses(knotCross[0], knotCross[1], aColor, vColor, uColor, lColor)

            newRow += `<div id="colorized-output-grid-${w}-${l}" class="colorized-output-grid-tile">${knotCrossSVG}</div>`
        }

        newGrid += `<div class="colorized-output-grid-row">${newRow}</div>`
    }

    colorized_renderer_grid.innerHTML = newGrid;
}

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

function resetDesignRepeatControls(){
    document.getElementById("design-control-label").style.visibility = "visible";
    document.getElementById("design-minus").style.visibility = "visible";
    document.getElementById("design-count").style.visibility = "visible";
    document.getElementById("design-plus").style.visibility = "visible";

    var overallLength = currentDesignLength * designer_l;
    var defaultDesignRepeats = Math.floor(12 / overallLength) ?? 1;
    console.log(`overall length ${overallLength} => default repeats ${defaultDesignRepeats}`)
    
    designRepeats = defaultDesignRepeats;
    adjustToDisplayDesignRepeats();
}

function adjustToDisplayDesignRepeats(){
    if(designRepeats < 1) {
        designRepeats = 1;
    }

    document.getElementById("design-count").innerHTML = designRepeats;

    var currentRowsInGrid = colorized_renderer_grid.children.length;
    var desiredRowsInGrid = currentDesignLength * designer_l * designRepeats;

    if(desiredRowsInGrid < currentRowsInGrid){
        console.log("here")
        var remainingBlocks = Array.from(colorized_renderer_grid.children).splice(0, currentDesignLength * designer_l * designRepeats);
        colorized_renderer_grid.innerHTML = ""
        remainingBlocks.forEach(block => {
            colorized_renderer_grid.innerHTML += `<div class="colorized-output-grid-row">${block.innerHTML}</div>`;
        })

    } else if (desiredRowsInGrid > currentRowsInGrid){
        var coreBlock = Array.from(colorized_renderer_grid.children).splice(0, currentDesignLength * designer_l);
        coreBlock.forEach(block => {
            colorized_renderer_grid.innerHTML += `<div class="colorized-output-grid-row">${block.innerHTML}</div>`;
        })
        adjustToDisplayDesignRepeats();
    }
}

function createColorControls() {
    uniqueStrands = {};
    colorIndex = 0;

    findUniqueStrands();
    var usArray = Object.entries(uniqueStrands);

    for (let uniqueStrand = 0; uniqueStrand < usArray.length; uniqueStrand++) {
        var usIndex = usArray[uniqueStrand][0];
        var usColor = usArray[uniqueStrand][1];

        addColorStrandToList(usIndex, usColor);
    }
    for (let uniqueStrand = 0; uniqueStrand < usArray.length; uniqueStrand++) {
        var usIndex = usArray[uniqueStrand][0];
        addEventListenersToColorStrands(usIndex);
    }
}

function addColorStrandToList(index, curColor) {
    // create color description
    var container = document.getElementById('color-settings')
    var newElement = `<div class='color-picker horizontal-container'>
        <div class='colorIndex'>${index}:</div> 
        <div id='color-setting-${index}-minus' class='button sign'>←</div>
        <div id='color-setting-${index}-inkwell' class='inkwell' style='background-color:${curColor["hex"]}'></div>
        <div id='color-setting-${index}-plus' class='button sign'>→</div>
        <div id='color-setting-${index}-label'>${curColor["label"]}</div>
    </div>`
    container.innerHTML += newElement;
}

function addEventListenersToColorStrands(index) {
    // add listeners to buttons
    document.getElementById(`color-setting-${index}-minus`).addEventListener("click", (e) => { changeStrandColor(index, false) });
    document.getElementById(`color-setting-${index}-plus`).addEventListener("click", (e) => { changeStrandColor(index, true) });
}

function changeStrandColor(index, isIncrement) {
    // find new color
    var newColor = uniqueStrands[index]["i"];
    if (isIncrement) newColor = (newColor + 1) % colors.length;
    else newColor = (newColor + colors.length - 1) % colors.length;
    uniqueStrands[index] = colors[newColor]

    // update color pickers
    document.getElementById(`color-setting-${index}-inkwell`).style.backgroundColor = uniqueStrands[index]["hex"];
    document.getElementById(`color-setting-${index}-label`).textContent = `${uniqueStrands[index]["label"]}`;

    // update grid
    createRendererColorizedGrid(strandsMap);
    adjustToDisplayDesignRepeats();
}

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

function getKnotCrosses(v, a, aColor = "FF0000", vColor = "EF0000", uColor = "FF0000", lColor = "FF0000") {

    var aPath = getPath(a, aColor);
    var vPath = getPath(v, vColor);

    var uStyle = "none";
    var lStyle = "none";
    // upp VDx, RxD --- low VxD, LDx
    if (v && v[0] == "V" && v[1] == "D") uStyle = "inline"
    if (v && v[0] == "R" && v[2] == "D") uStyle = "inline"
    if (v && v[0] == "V" && v[2] == "D") lStyle = "inline"
    if (a && a[0] == "L" && a[1] == "D") lStyle = "inline"

    return `<svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        version="1.1"
        id="svg1"
        sodipodi:docname="knotcrosses1_Layer 1.svg"
        inkscape:export-filename="knotcrosses2.svg"
        inkscape:export-xdpi="96"
        inkscape:export-ydpi="96"
        inkscape:version="1.3.2 (091e20e, 2023-11-25, custom)"
        xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"
        xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd"
        xmlns="http://www.w3.org/2000/svg"
        xmlns:svg="http://www.w3.org/2000/svg">
        <sodipodi:namedview
            id="namedview1"
            pagecolor="#ffffff"
            bordercolor="#000000"
            borderopacity="0.25"
            inkscape:showpageshadow="2"
            inkscape:pageopacity="0.0"
            inkscape:pagecheckerboard="0"
            inkscape:deskcolor="#d1d1d1"
            inkscape:zoom="11.393499"
            inkscape:cx="18.607102"
            inkscape:cy="15.842368"
            inkscape:window-width="1920"
            inkscape:window-height="991"
            inkscape:window-x="-9"
            inkscape:window-y="-9"
            inkscape:window-maximized="1"
            inkscape:current-layer="svg1" />
        <defs
            id="defs1" />
        <g
            id="layer1"
            style="display:inline"
            transform="translate(-0.0426572,-0.02032665)">

            ${aPath}
            ${vPath}

            <path
            style="display:${lStyle};fill:none;fill-opacity:1;stroke:#${lColor};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M 27.084097,36.583452 37.462475,26.36981"
            id="path26-8"
            inkscape:label="LOW" />

            <path
            style="display:${uStyle};fill:none;fill-opacity:1;stroke:#${uColor};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M 5.2715568,-4.9420849 -5.1068212,5.2715572"
            id="path26"
            inkscape:label="UPP" />
        </g>
    </svg>`
}

function getPath(path, color = "FFFFFF") {

    switch (path) {
        case "ADC": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M -0.31848006,32.289333 C 15.660928,15.815717 15.908032,15.980453 15.908032,15.980453 c 0,0 9.88417,-8.319177 15.732303,-8.566281 5.848134,-0.247104 8.648649,-0.164736 8.648649,-0.164736"
            id="path24"
            inkscape:label="ADC" />`;
        case "ADG": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M -0.12065806,32.041319 C 16.352959,16.061911 16.188223,15.814807 16.188223,15.814807 c 0,0 8.319175,-9.88417 8.566279,-15.73230403 C 25.001606,-5.76563 24.919238,-8.566145 24.919238,-8.566145"
            id="path24-7"
            inkscape:label="ADG" />`;
        case "ACD": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M 31.875416,-0.09632603 C 15.896008,16.377291 15.648904,16.212555 15.648904,16.212555 c 0,0 -9.88417,8.319177 -15.73230306,8.566281 C -5.931533,25.02594 -8.732048,24.943572 -8.732048,24.943572"
            id="path24-79"
            inkscape:label="ACD" />`;
        case "AGD": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M 32.007067,-0.01304803 C 15.533449,15.96636 15.698185,16.213464 15.698185,16.213464 c 0,0 -8.319175,9.884171 -8.566279,15.732304 -0.247104,5.848133 -0.164736,8.648648 -0.164736,8.648648"
            id="path24-7-6"
            inkscape:label="AGD" />`;
        case "AGC": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="m 7.164978,32.137065 c 0,0 4.118404,-20.756757 25.039897,-24.710425 C 53.126368,3.472972 46.207449,-4.434363 46.207449,-4.434363"
            id="path28"
            inkscape:label="AGC" />`;
        case "ACG": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="m 24.721417,0.16578097 c 0,0 -4.118404,20.75675703 -25.03989706,24.71042503 C -21.239973,28.829874 -14.321054,36.737209 -14.321054,36.737209"
            id="path27"
            inkscape:label="ACG" />`;
        case "ACC": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M -0.23611306,24.575251 C 11.70726,22.516049 15.825663,16.091338 15.825663,16.091338 c 0,0 6.91892,-7.166023 15.402832,-8.566281 C 44.487486,5.336679 41.689241,0.11192997 41.689241,0.11192997"
            id="path29"
            inkscape:label="ACC" />`;
        case "AGG": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="m 7.079804,33.291425 c 2.059202,-11.943373 8.483913,-16.061776 8.483913,-16.061776 0,0 7.166022,-6.918919 8.56628,-15.402832 2.188378,-13.258991 7.413127,-10.460746 7.413127,-10.460746"
            id="path30"
            inkscape:label="AGG" />`;
        case "ADD": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M 29.828238,2.224983 1.740723,30.230131"
            id="path25"
            inkscape:label="ADD" />`;

        case "VGD": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="m 30.515979,30.547079 c -16.473616,-15.979408 -16.30888,-16.30888 -16.30888,-16.30888 0,0 -6.7541833,-9.6370663 -7.0012875,-15.4851993 -0.2471042,-5.848134 -1.3178894,-8.8957537 -1.3178894,-8.8957537"
            id="path24-2"
            inkscape:label="VGD" />`;
        case "VCD": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M 30.679805,30.761097 C 16.759599,16.346683 14.865133,15.111161 14.865133,15.111161 c 0,0 -10.2136421,-7.66023 -16.0617761,-7.907334 -5.848133,-0.247104 -8.7310163,-1.9768338 -8.7310163,-1.9768338"
            id="path24-7-5"
            inkscape:label="VCD" />`;
        case "VDG": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M -0.38705463,-0.24655982 C 16.086562,15.732848 16.580771,16.391793 16.580771,16.391793 c 0,0 7.989704,9.307593 8.236808,15.155726 0.247104,5.848134 0,8.566281 0,8.566281"
            id="path24-79-2"
            inkscape:label="VDG" />`;
        case "VDC": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M -0.96272169,-1.2842591 C 15.016686,15.189359 14.85195,14.448046 14.85195,14.448046 c 0,0 10.460748,9.8018 16.308881,10.048904 5.848133,0.247104 8.236807,0 8.236807,0"
            id="path24-7-6-6"
            inkscape:label="VDC" />`;
        case "VGC": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="m 30.775551,24.299142 c 0,0 -19.603604,-4.365508 -23.5572721,-25.28700103 C 3.2646111,-21.909352 -5.7958771,-16.061218 -5.7958771,-16.061218"
            id="path28-8"
            inkscape:label="VGC" />`;
        case "VCG": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="m -1.1957328,7.1545439 c 0,0 21.5804378,2.8005145 25.5341058,23.7220071 3.953668,20.921493 11.037322,13.590734 11.037322,13.590734"
            id="path27-1"
            inkscape:label="VCG" />`;
        case "VGG": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="m 24.202154,30.299976 c -2.059202,-11.943373 -9.47233,-15.979408 -9.47233,-15.979408 0,0 -6.1776055,-6.7541836 -7.5778635,-15.23809614 C 4.9635825,-14.176519 -1.2495836,-11.54301 -1.2495836,-11.54301"
            id="path29-7"
            inkscape:label="VDD" />`;
        case "VCC": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M 32.177015,24.549052 C 20.233642,22.48985 16.115239,16.065139 16.115239,16.065139 c 0,0 -6.9189188,-7.166022 -15.40283175,-8.56628 C -12.546584,5.310481 -9.7483388,0.08573198 -9.7483388,0.08573198"
            id="path30-6"
            inkscape:label="VCC" />`;
        case "VDD": return `<path
            style="display:inline;fill:none;fill-opacity:1;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-linejoin:miter;stroke-dasharray:none;stroke-opacity:1"
            d="M 0.45162889,0.48272916 28.29204,28.32314"
            id="path25-5"
            inkscape:label="VDD" />`;
        case "LCG": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="m 32.254009,23.688845 c 0,0 -7.12599,-6.468573 -7.723703,-24.3998795 l -0.08777,-2.63308"
            id="path5"
            inkscape:label="LCG"
            sodipodi:nodetypes="csc" />`;

        case "LGC": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="m 32.780625,7.3929521 c 0,0 -7.12599,6.4685729 -7.723703,24.3998799 l -0.08777,2.63308"
            id="path6"
            inkscape:label="LGC"
            sodipodi:nodetypes="csc" />`;
        case "LDC": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="m 29.850906,30.319286 c -2.984158,-3.861851 -4.142988,-6.054994 -4.476235,-10.8834 -0.10565,-1.530748 -0.360627,-3.282543 0.263307,-5.529469 0.864148,-3.111992 2.437409,-4.2106887 3.423004,-4.7395447 l 3.598544,-1.930926"
            id="path1"
            sodipodi:nodetypes="csssc"
            inkscape:label="LDC" />`;
        case "LCD": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="m 29.983788,2.00064 c -2.984158,3.861851 -4.142989,6.0549938 -4.476236,10.883399 -0.10565,1.530748 -0.360627,3.282543 0.263307,5.529469 0.864149,3.111992 2.43741,4.210689 3.423005,4.739545 l 3.598544,1.930926"
            id="path1-4"
            sodipodi:nodetypes="csssc"
            inkscape:label="LCD"
            transform="translate(0.0426572,0.02032665)" />`;
        case "LDG": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="M 24.969153,-0.67608665 C 22.336071,10.64616 22.59938,22.75833 32.078469,32.500728"
            id="path4"
            sodipodi:nodetypes="cc"
            inkscape:label="LDG" />`;
        case "LGD": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="M 24.969153,33.109372 C 22.336071,21.787125 22.59938,9.6749552 32.078469,-0.0674427"
            id="path3"
            sodipodi:nodetypes="cc"
            inkscape:label="LGD" />`;
        case "LCC": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="M 31.902931,7.3051827 C 16.286148,16.336359 31.42573,24.181893 31.990701,24.244668 v 0"
            id="path7"
            sodipodi:nodetypes="ccc"
            inkscape:label="LCC" />`;
        case "LDD": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="M 31.902931,0.108096 C 16.631064,15.994349 31.9907,32.143909 31.9907,32.143909 l 2.106465,2.106464"
            id="path2"
            sodipodi:nodetypes="ccc"
            inkscape:label="LDD" />`;
        case "LGG": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="m 24.793614,-1.9983684 0.08777,36.4242804"
            id="path9"
            sodipodi:nodetypes="cc"
            inkscape:label="LGG" />`;

        case "RCG": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="m 0.35516975,23.733344 c 0,0 7.12599005,-6.468573 7.72370305,-24.39987955 l 0.08777,-2.63308005"
            id="path5-6"
            inkscape:label="RCG"
            sodipodi:nodetypes="csc" />`;
        case "RGC": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="m -0.17144625,7.437451 c 0,0 7.12599005,6.468573 7.72370305,24.39988 l 0.08777,2.63308"
            id="path6-9"
            inkscape:label="RGC"
            sodipodi:nodetypes="csc" />`;
        case "RDC": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="m 2.7582728,30.363785 c 2.984158,-3.861851 4.142988,-6.054994 4.476235,-10.8834 0.10565,-1.530748 0.360627,-3.282543 -0.263307,-5.529469 -0.864148,-3.111992 -2.437409,-4.2106891 -3.423004,-4.7395448 l -3.59854405,-1.930926"
            id="path1-6"
            sodipodi:nodetypes="csssc"
            inkscape:label="RDC" />`;
        case "RCD": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="m 2.5827338,2.0654656 c 2.984158,3.8618509 4.142989,6.0549938 4.476236,10.8833994 0.10565,1.530748 0.360627,3.282543 -0.263307,5.529469 -0.864149,3.111992 -2.43741,4.210689 -3.423005,4.739545 l -3.59854405,1.930926"
            id="path1-4-4"
            sodipodi:nodetypes="csssc"
            inkscape:label="RCD" />`;
        case "RDG": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="M 7.6400258,-0.6315877 C 10.273108,10.690659 10.009799,22.802829 0.53070975,32.545227"
            id="path4-8"
            sodipodi:nodetypes="cc"
            inkscape:label="RDG" />`;
        case "RGD": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="M 7.6400258,33.153871 C 10.273108,21.831624 10.009799,9.7194541 0.53070975,-0.02294375"
            id="path3-6"
            sodipodi:nodetypes="cc"
            inkscape:label="RGD" />`;
        case "RCC": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="M 0.70624775,7.3496816 C 16.323031,16.380858 1.1834488,24.226392 0.61847775,24.289167 v 0"
            id="path7-0"
            sodipodi:nodetypes="ccc"
            inkscape:label="RCC" />`;
        case "RDD": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="M 0.70624775,0.15259495 C 15.978115,16.038848 0.61847775,32.188408 0.61847775,32.188408 l -2.10646495,2.106464"
            id="path2-1"
            sodipodi:nodetypes="ccc"
            inkscape:label="RDD" />`;
        case "RGG": return `<path
            style="display:inline;fill:none;stroke:#${color};stroke-width:5.7;stroke-linecap:square;stroke-opacity:1"
            d="M 7.8155648,-1.9538695 7.7277948,34.470411"
            id="path9-6"
            sodipodi:nodetypes="cc"
            inkscape:label="RGG" />`;
    }
}

