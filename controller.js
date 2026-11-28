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

var currentPaintColor = 0;

// logging
var logCMerge = false;
var logGMerge = true;
var logDMerge = false;
var logFlatten = false;
var logStrandAssignment = false;

// colors
var colors = [
    { "label": "Red", "hex": "#c30000", "i": 0 },
    { "label": "Gold", "hex": "#d9c126", "i": 1},
    { "label": "Green", "hex": "#669826", "i": 2 },
    { "label": "Teal", "hex": "#44bfa8", "i": 3 },
    { "label": "Blue", "hex": "#2b58b8", "i": 4 },
    { "label": "Orchid", "hex": "#9d6d84", "i": 5 },
    { "label": "White", "hex": "#e5e5df", "i": 6 },

    { "label": "Rose", "hex": "#c27474", "i": 7 },
    { "label": "Yellow", "hex": "#e2d37c", "i": 8 },
    { "label": "Pale Green", "hex": "#98c198", "i": 9 },
    { "label": "Pale Blue", "hex": "#94bbdb", "i": 10 },
    { "label": "Violet", "hex": "#b58bce", "i": 11 },
    { "label": "Ochre", "hex": "#bf9b18", "i": 12 },
    { "label": "Silver", "hex": "#969b9b", "i": 13 },

    { "label": "Maroon", "hex": "#860000", "i": 14 },
    { "label": "Dark Brown", "hex": "#814217", "i": 15 },
    { "label": "Forest Green", "hex": "#1d6c1f", "i": 16 },
    { "label": "Dark Blue", "hex": "#293c7a", "i": 17 },
    { "label": "RoyalPurple", "hex": "#8e28ad", "i": 18},
    { "label": "Brown", "hex": "#966f56", "i": 19 },
    { "label": "Black", "hex": "#202020", "i": 20 },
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

    if (showPeriod) rendererPeriodToggle.innerHTML = "Highlight Repeats Off";
    else rendererPeriodToggle.innerHTML = "Highlight Repeats On";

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

    var joinPairs = [];
    for (var s = 0; s < originalStrandsLength; s++) {
        var strand = bottomStrands[s]
        var strandIndex = strandsMap.length - originalStrandsLength + s;
        console.log(`${s}: Joining bottom strand ${strand} @ si ${strandIndex}`);

        // calculate top index
        var topIndex = calculateTopStrandToMatchBottom(s)
        console.log(`${s}: connects to ${topIndex}`)

        // join together 
        console.log(`${strandIndex}: ${topIndex} =?= ${strand}, ${strandsMap[topIndex]} =?= ${strandsMap[strand]}`)
        if(topIndex != -1 && topIndex != strand && strand != -1){
            console.log(`\t\t${strand} SHOULD JOIN ${strandsMap[topIndex]}`)
            console.log(`adding join pair ${[strand, strandsMap[topIndex]]}`);
            joinPairs.push([strand, strandsMap[topIndex]]);
        }
    }

    console.log(joinPairs);

    var joinGroups = [];
    for(var jps = 0; jps < joinPairs.length; jps++){
        var pair = joinPairs[jps];
        var hasBeenAdded = false;

        for(var jgs = 0; jgs < joinGroups.length; jgs++){
            var group = joinGroups[jgs];
            if(group.includes(pair[0])){
                hasBeenAdded = true;
                if(!group.includes(pair[1])){
                    joinGroups[jgs].push(pair[1])
                }
            } else if (group.includes(pair[1])){
                hasBeenAdded = true;
                if(!group.includes(pair[0])){
                    joinGroups[jgs].push(pair[0])
                }
            }
        }
        if(!hasBeenAdded){
            joinGroups.push(pair);
        }
    }

    console.log(joinGroups);

    for(var jgs = 0; jgs < joinGroups.length; jgs++){
        var minStrand = Math.min(...joinGroups[jgs]);
        for(var s = 0; s < joinGroups[jgs].length; s++){
            var thisStrand = joinGroups[jgs][s]
            if(thisStrand != minStrand){
                strandsMap[thisStrand] = minStrand;
            }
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

        // console.log(`${startingPosition}: ${oldPosition}${oldAspect} to ${currentPosition}${preswitchAspect}. Is inflection? ${isInflection} Frame ${Math.abs(frame) % lcm} `)
        // console.log(`Math.abs(frame) ${Math.abs(frame)} mod lcm ${lcm} = ${Math.abs(frame) % lcm}`)
// 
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
            if(logging) console.log(`Encountered a loop at ${index}: map index ${strandsMap[index]} to ${strandsMap[strandsMap[index]]}, row ${index % originalStrandsLength}`)
            break;
        } else {
            strandsMap[index] = strandsMap[strandsMap[index]];
        }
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
    document.getElementById("colorized-output-settings").style.visibility = "visible";
    document.getElementById("design-control-label").style.visibility = "visible";
    document.getElementById("design-minus").style.visibility = "visible";
    document.getElementById("design-count").style.visibility = "visible";
    document.getElementById("design-plus").style.visibility = "visible";

    var overallLength = currentDesignLength * designer_l;
    var defaultDesignRepeats = Math.floor(12 / overallLength) ?? 1;
    console.log(`overall length ${overallLength} => default repeats ${defaultDesignRepeats}`)
    
    designRepeats = defaultDesignRepeats;
    adjustToDisplayDesignRepeats();

    document.getElementById("design-stats").innerHTML = `<p>Pattern Length: ${designer_l}</p>`
    document.getElementById("design-stats").innerHTML += `<p>Pattern Repeats: ${currentDesignLength}</p>`
    document.getElementById("design-stats").innerHTML += `<p>Overall Design Length: ${overallLength}</p>`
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

    createInkwells();
}

function createInkwells(){
    var paintTray = document.getElementById("paint-tray");
    var paintTrayHtml = "<img class='inkwell' src='paintbucket.svg'/>";
    currentPaintColor = 0;

    colors.forEach(color => {
        var fontColor = "";
        switch(color.i){
            case 4:
            case 14:
            case 15:
            case 16:
            case 17:
            case 18:
            case 19:
            case 20:
                fontColor = "color:antiquewhite;"
        }

        var paintTrayColumns = 7;
        if(color.i % paintTrayColumns == 0) paintTrayHtml += "<div>";
        paintTrayHtml += `<div id='paint-tray-${color.i}-inkwell' class='inkwell' style='background-color:${color.hex};${fontColor}'></div>`;
        if(color.i % paintTrayColumns == paintTrayColumns - 1) paintTrayHtml += "</div>";
    })

    paintTray.innerHTML = paintTrayHtml;

    document.getElementById(`paint-tray-${currentPaintColor}-inkwell`).innerHTML = "★";

    for(let c = 0; c < colors.length; c++){
        document.getElementById(`paint-tray-${c}-inkwell`).addEventListener("click", (e) => { selectNewColor(c)});
    }
}

function selectNewColor(index){
    document.getElementById(`paint-tray-${currentPaintColor}-inkwell`).innerHTML = "";
    currentPaintColor = index;
    document.getElementById(`paint-tray-${currentPaintColor}-inkwell`).innerHTML = "★";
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
    document.getElementById(`color-setting-${index}-inkwell`).addEventListener("click", (e) => { changeStrandColorToCurrent(index) });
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

function changeStrandColorToCurrent(index) {
    // update color pickers
    document.getElementById(`color-setting-${index}-inkwell`).style.backgroundColor = colors[currentPaintColor]["hex"];
    document.getElementById(`color-setting-${index}-label`).textContent = `${colors[currentPaintColor]["label"]}`;

    uniqueStrands[index] = colors[currentPaintColor];

    // update grid
    createRendererColorizedGrid(strandsMap);
    adjustToDisplayDesignRepeats();
}

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

function getKnotCrosses(v, a, aColor = "FF0000", vColor = "EF0000", uColor = "FF0000", lColor = "FF0000") {

    var strokeWidth = 1
    var aPath = getPath(a, aColor, strokeWidth);
    var vPath = getPath(v, vColor, strokeWidth);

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
                style="display:${lStyle};fill:#${lColor};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
                d="m 14.402127,44.215746 36.220001,-36.3130616 5.7,5.7130626 -36.300001,36.199999 z"
                id="path1-3-4" />

            <path
                style="display:${uStyle};fill:#${uColor};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
                d="m -23.170306,17.561493 36.220001,-36.313062 5.7,5.713063 -36.300001,36.199999 z"
                id="path1-3-4-8" />

        </g>
    </svg>`
}

function getPath(path, color = "FFFFFF", strokeWidth = 1) {

    switch (path) {
        case "ADC": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 34.153212,4.0203267 c 0,0 -8.633137,-0.7582366 -18.012074,6.5505913 C 5.7563376,18.663597 -4.8979824,31.610039 -4.8979824,31.610039 L 0.74968755,36.947397 16.265263,21.571005 c 0,0 9.964214,-9.339262 15.728982,-9.482301 l 2.197666,-0.05453 z"
            id="path2-0" />`;
        case "ADG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 28.194943,-1.8351141 c 0,0 0.758237,8.633137 -6.550591,18.0120731 C 13.551673,26.56176 0.60522993,37.21608 0.60522993,37.21608 L -4.7321281,31.56841 10.644265,16.052834 c 0,0 9.339262,-9.9642141 9.482301,-15.72898109 l 0.05453,-2.19766601 z"
            id="path2-8-5" />`;
        case "ACD": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m -1.8402755,28.055935 c 0,0 8.6331372,0.758237 18.0120735,-6.550591 C 26.556599,13.412665 37.210919,0.46622295 37.210919,0.46622295 L 31.563249,-4.871135 16.047673,10.505257 c 0,0 -9.9642136,9.339262 -15.7289815,9.482301 l -2.197666,0.05453 z"
            id="path2-8" />`;
        case "AGD": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 3.9214387,34.363245 c 0,0 -0.758237,-8.633137 6.5505913,-18.012072 C 18.564709,5.9663716 31.511152,-4.6879487 31.511152,-4.6879487 L 36.84851,0.95972156 21.472117,16.475298 c 0,0 -9.339262,9.964213 -9.482301,15.72898 l -0.05453,2.197666 z"
            id="path3-5" />`;
        case "AGC": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 34.120443,4.0810309 -1.985994,-0.06206 c 0,0 -9.635043,0.516629 -13.912127,2.358388 C 12.523759,8.8312206 9.806483,10.672859 6.81303,17.672678 2.976508,26.643903 4.020227,33.933001 4.020227,33.933001 h 7.881912 l -0.06206,-1.923931 c 0,0 -1.117121,-10.736779 6.144168,-16.322387 5.116919,-3.936094 15.950011,-3.661674 15.950011,-3.661674 z"
            id="path5-5-5" />`;
        case "ACG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m -2.0771473,27.991717 1.98599378,0.06206 c 0,0 9.63504272,-0.516629 13.91212752,-2.358388 5.698563,-2.453862 8.415839,-4.2955 11.409292,-11.295319 3.836521,-8.9712251 2.792803,-16.2603231 2.792803,-16.2603231 h -7.881912 l 0.06206,1.92393096 c 0,0 1.117121,10.73677914 -6.144168,16.32238714 -5.1169198,3.936094 -15.9500113,3.661674 -15.9500113,3.661674 z"
            id="path5-5" />`;
        case "ACC": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m -1.9951346,28.22245 3.9099251,-0.124125 c 0,0 8.8305025,-1.719096 11.9780235,-4.716735 l 5.213234,-4.964984 c 0,0 4.016563,-4.436214 6.826853,-5.089108 l 6.144168,-1.427433 1.861869,0.06206 0.124125,-7.8819121 -2.234243,-0.06206 c 0,0 -5.709733,0.372376 -10.302342,2.544555 -5.130018,2.42636 -8.626661,8.3784091 -13.7157688,11.2332751 -4.8765579,2.73563 -7.19922715,2.234243 -7.19922715,2.234243 H -1.9330723 Z"
            id="path4-1"
            transform="translate(0.0426572,0.02032665)" />`;
        case "AGG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 28.282368,-1.887338 -0.124125,3.9099251 c 0,0 -1.719096,8.8305029 -4.716734,11.9780239 l -4.964985,5.213234 c 0,0 -4.436214,4.016563 -5.089109,6.826853 l -1.427433,6.144168 0.06206,1.861869 -7.8819114,0.124125 -0.06206,-2.234243 c 0,0 0.372376,-5.709733 2.544555,-10.302342 2.42636,-5.130018 8.3784094,-8.626661 11.2332754,-13.7157692 2.73563,-4.8765579 2.234243,-7.19922704 2.234243,-7.19922704 V -1.8252757 Z"
            id="path4-3"
            transform="translate(0.0426572,0.02032665)" />`;
        case "ADD": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m -4.7470067,31.543832 36.2200007,-36.3130626 5.7,5.71306305 L 0.87299319,37.143832 Z"
            id="path1-3" />`;

        case "VGD": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 4.0101024,-2.1454256 c 0,0 -0.758237,8.633137 6.5505906,18.0120726 8.092679,10.384801 21.039122,21.039121 21.039122,21.039121 L 36.937173,31.258098 21.56078,15.742522 c 0,0 -9.339262,-9.9642136 -9.482301,-15.72898061 l -0.05453,-2.19766599 z"
            id="path3" />`;
        case "VCD": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m -1.9573428,4.0203267 c 0,0 8.633137,-0.7582366 18.0120738,6.5505913 10.384801,8.092679 21.039121,21.039121 21.039121,21.039121 l -5.64767,5.337358 -15.515576,-15.376392 c 0,0 -9.9642141,-9.339262 -15.72898245,-9.482301 l -2.19766595,-0.05453 z"
            id="path2" />`;
        case "VDG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 28.10628,34.052933 c 0,0 0.758237,-8.633137 -6.550591,-18.012072 C 13.46301,5.6560596 0.51656624,-4.9982607 0.51656624,-4.9982607 L -4.8207918,0.64940956 10.555602,16.164986 c 0,0 9.339262,9.964213 9.482301,15.72898 l 0.05453,2.197666 z"
            id="path2-8-5-3" />`;
        case "VDC": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 34.036144,28.055935 c 0,0 -8.633137,0.758237 -18.012073,-6.550591 C 5.6392706,13.412665 -5.0150494,0.46622295 -5.0150494,0.46622295 L 0.63262055,-4.871135 16.148196,10.505257 c 0,0 9.964214,9.339262 15.728981,9.482301 l 2.197666,0.05453 z"
            id="path2-8-8" />`;
        case "VGC": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 4.0767069,-2.0897917 -0.062062,1.98599375 c 0,0 0.5166292,9.63504225 2.3583877,13.91212795 2.4538618,5.698563 4.2955004,8.415839 11.2953184,11.409292 8.971225,3.836521 16.260323,2.792803 16.260323,2.792803 v -7.881912 l -1.923931,0.06206 c 0,0 -10.736779,1.117121 -16.322387,-6.144168 C 11.746263,8.9294841 12.020683,-1.9036068 12.020683,-1.9036068 Z"
            id="path5" />`;
        case "VCG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 27.966589,34.16254 0.06206,-1.985994 c 0,0 -0.51663,-9.635043 -2.358388,-13.912128 C 23.216399,12.565855 21.37476,9.8485786 14.374943,6.8551256 5.403717,3.0186049 -1.8853797,4.0623229 -1.8853797,4.0623229 v 7.8819121 l 1.92393098,-0.06206 c 0,0 10.73677872,-1.117121 16.32238672,6.144168 3.936095,5.116921 3.661675,15.950012 3.661675,15.950012 z"
            id="path5-7" />`;
        case "VGG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 3.7858005,-2.048056 0.1241246,3.9099251 c 0,0 1.7190956,8.8305029 4.7167345,11.9780239 l 4.9649844,5.213234 c 0,0 4.436214,4.016563 5.089109,6.826853 l 1.427433,6.144168 -0.06206,1.861869 7.881912,0.124125 0.06206,-2.234243 c 0,0 -0.372376,-5.709733 -2.544555,-10.302342 C 23.019183,16.343539 17.067133,12.846896 14.212267,7.7577878 11.476637,2.8812299 11.978024,0.55856072 11.978024,0.55856072 V -1.9859937 Z"
            id="path4"
            transform="translate(0.0426572,0.02032665)" />`;
        case "VCC": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m -1.8344166,3.7258829 3.9099251,0.124125 c 0,0 8.8305025,1.719096 11.9780235,4.716734 l 5.213234,4.9649851 c 0,0 4.016563,4.436213 6.826853,5.089108 l 6.144168,1.427433 1.861869,-0.06206 0.124125,7.881911 -2.234243,0.06206 c 0,0 -5.709733,-0.372376 -10.302342,-2.544555 C 16.557178,22.959264 13.060535,17.007215 7.9714272,14.152349 3.0948693,11.41672 0.77220015,11.918107 0.77220015,11.918107 H -1.7723543 Z"
            id="path4-3-6"
            transform="translate(0.0426572,0.02032665)" />`;
        case "VDD": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="M 0.7426572,-4.8996733 37.05572,31.320327 l -5.713063,5.7 L -4.8573428,0.72032665 Z"
            id="path1" />`;

        case "LCG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 20.026718,-2.0277294 0.06206,2.29630526 V 10.63298 c 0,0 -0.310312,6.268293 2.792804,12.598648 1.997145,4.074175 8.130161,4.530548 8.130161,4.530548 l 3.165177,0.124125 -0.310311,-7.757788 H 32.00474 c 0,0 -3.481749,-0.378462 -3.7858,-6.702729 C 27.908627,6.9713046 28.094815,0.20651356 28.094815,0.20651356 l -0.06206,-2.23424286 z"
            id="path11" />`;
        case "LGC": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 20.143804,33.979624 0.06206,-2.296306 V 21.318914 c 0,0 -0.310312,-6.268293 2.792804,-12.5986476 1.997145,-4.074175 8.130161,-4.530548 8.130161,-4.530548 l 3.165177,-0.124125 -0.310311,7.7577876 h -1.861869 c 0,0 -3.481749,0.378462 -3.7858,6.702729 -0.310313,6.45448 -0.124125,13.219271 -0.124125,13.219271 l -0.06206,2.234243 z"
            id="path11-9" />`;
        case "LDC": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 31.391219,37.026237 c 0,0 -6.764791,-7.01304 -10.054092,-13.281333 C 17.497773,16.428397 20.157943,8.5396399 24.564366,6.0571479 28.894488,3.6176434 32.011842,4.0090924 32.011842,4.0090924 h 1.923932 v 7.8198496 l -1.737745,-0.06206 c 0,0 -4.344361,0.248249 -3.971987,4.530548 0.372374,4.282299 1.290768,5.818501 2.544555,7.571601 2.808615,3.927129 5.027046,6.20623 5.027046,6.20623 l 1.489495,1.489493 -5.87333,5.450189 z"
            id="path10-4" />`;
        case "LCD": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 31.322057,-5.0687821 c 0,0 -6.764791,7.0130401 -10.054092,13.2813326 -3.839354,7.3165075 -1.179184,15.2052645 3.227239,17.6877565 4.330122,2.439505 7.447476,2.048056 7.447476,2.048056 h 1.923932 v -7.81985 l -1.737745,0.06206 c 0,0 -4.344361,-0.248249 -3.971987,-4.530548 0.372374,-4.282299 1.290768,-5.8185013 2.544555,-7.571601 2.808615,-3.9271296 5.027046,-6.2062303 5.027046,-6.2062303 L 37.217976,0.39270046 31.344646,-5.057488 Z"
            id="path10" />`;
        case "LDG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 31.319912,36.956836 c 0,0 -6.868229,-8.254286 -8.750785,-12.040087 -1.882557,-3.7858 -2.544554,-10.674715 -2.544554,-10.674715 l 0.124122,-16.3844483 8.006037,0.248249 -0.06206,11.9159613 c 0,0 -0.369828,7.403618 1.551558,11.357402 2.642871,5.43844 7.571601,10.240281 7.571601,10.240281 z"
            id="path9-6" />`;
        case "LGD": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 31.259995,-4.9446575 c 0,0 -6.868229,8.2542863 -8.750785,12.0400868 C 20.626653,10.88123 19.964656,17.770145 19.964656,17.770145 l 0.124122,16.384448 8.006037,-0.248249 -0.06206,-11.915961 c 0,0 -0.369828,-7.403618 1.551558,-11.357402 2.642871,-5.4384394 7.571601,-10.24028054 7.571601,-10.24028054 z"
            id="path9" />`;
        case "LCC": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="M 33.928674,4.0543763 H 31.94268 c 0,0 -12.297165,-0.014494 -11.900023,11.9659507 0.372374,11.233277 11.900023,11.865974 11.900023,11.865974 h 2.048056 l -0.124124,-7.757788 -1.737745,-0.06206 c 0,0 -3.840732,0.311783 -4.08621,-4.046126 -0.227432,-4.037545 3.962086,-4.146098 3.962086,-4.146098 l 2.110118,0.06206 z"
            id="path8" />`;
        case "LDD": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 31.38412,-4.9446575 -1.303309,1.3033083 c 0,0 -10.089282,9.6077124 -10.038154,19.6616762 0.06206,12.204035 10.082166,19.623762 10.082166,19.623762 l 1.383421,1.36537 5.399421,-5.523545 -1.241246,-1.489495 c 0,0 -7.501337,-7.732394 -7.623762,-13.976092 C 27.918533,9.6899716 35.666419,1.8201335 35.666419,1.8201335 l 1.427433,-1.30330843 z"
            id="path7" />`;
        case "LGG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="M 20.042657,-1.9796734 V 34.020327 h 8 V -1.9796734 Z"
            id="path6" />`;

        case "RCG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 12.185107,-2.0163801 -0.06206,2.29630528 V 10.64433 c 0,0 0.310312,6.268293 -2.7928041,12.598648 -1.997145,4.074175 -8.130161,4.530548 -8.130161,4.530548 l -3.1651766,0.124125 0.3103106,-7.757788 h 1.861869 c 0,0 3.481749,-0.378462 3.7858,-6.702729 C 4.3031979,6.9826539 4.1170099,0.21786288 4.1170099,0.21786288 L 4.1790699,-2.01638 Z"
            id="path11-90" />`;
        case "RGC": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 12.068021,33.990974 -0.06206,-2.296306 V 21.330264 c 0,0 0.310312,-6.268293 -2.7928041,-12.5986483 -1.997145,-4.074175 -8.130161,-4.530548 -8.130161,-4.530548 l -3.1651766,-0.124125 0.310311,7.7577883 h 1.8618686 c 0,0 3.481749,0.378462 3.7858,6.702729 0.310313,6.45448 0.124125,13.219271 0.124125,13.219271 l 0.06206,2.234243 z"
            id="path11-9-4" />`;
        case "RDC":return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 0.82060588,37.037587 c 0,0 6.76479102,-7.01304 10.05409212,-13.281333 C 14.714052,16.439747 12.053882,8.5509892 7.6474589,6.0684972 3.3173369,3.6289927 0.1999829,4.0204417 0.1999829,4.0204417 h -1.923932 v 7.8198503 l 1.737745,-0.06206 c 0,0 4.344361,0.248249 3.971987,4.530548 -0.372374,4.282299 -1.290768,5.818501 -2.544555,7.571601 -2.808615,3.927129 -5.0270456,6.20623 -5.0270456,6.20623 l -1.489495,1.489493 5.87332958,5.450189 z"
            id="path10-4-4" />`;
        case "RCD":  return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 0.88976788,-5.0574327 c 0,0 6.76479102,7.01304 10.05409212,13.2813325 3.839354,7.3165082 1.179184,15.2052652 -3.2272391,17.6877572 -4.330122,2.439505 -7.447476,2.048056 -7.447476,2.048056 h -1.923932 v -7.81985 l 1.737745,0.06206 c 0,0 4.344361,-0.248249 3.971987,-4.530548 C 3.6825709,11.389076 2.7641769,9.8528725 1.5103899,8.0997733 -1.2982251,4.1726437 -3.5166557,1.893543 -3.5166557,1.893543 L -5.0061507,0.40404978 0.86717888,-5.0461387 Z"
            id="path10-8" />`;
        case "RDG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 0.89191288,36.968186 c 0,0 6.86822902,-8.254286 8.75078542,-12.040087 1.8825567,-3.7858 2.5445537,-10.674715 2.5445537,-10.674715 l -0.124122,-16.384449 -8.0060371,0.248249 0.06206,11.915962 c 0,0 0.369828,7.403618 -1.551558,11.357402 -2.642871,5.43844 -7.5716006,10.240281 -7.5716006,10.240281 z"
            id="path9-6-3" />`;
        case "RGD": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 0.95182988,-4.9333077 c 0,0 6.86822902,8.2542858 8.75078542,12.0400863 C 11.585172,10.89258 12.247169,17.781495 12.247169,17.781495 l -0.124122,16.384448 -8.0060371,-0.248249 0.06206,-11.915961 c 0,0 0.369828,-7.403618 -1.551558,-11.357402 C -0.0153591,5.2058909 -4.9440887,0.40404978 -4.9440887,0.40404978 Z"
            id="path9-3" />`;
        case "RCC": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m -1.7168491,4.0657256 h 1.985994 c 0,0 12.2971651,-0.014494 11.9000231,11.9659514 C 11.796794,27.264954 0.2691449,27.897651 0.2691449,27.897651 h -2.0480556 l 0.1241236,-7.757788 1.737745,-0.06206 c 0,0 3.840732,0.311783 4.08621,-4.046126 0.227432,-4.037545 -3.962086,-4.146098 -3.962086,-4.146098 l -2.1101176,0.06206 z"
            id="path8-3" />`;
        case "RDD": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="m 0.82770488,-4.9333077 1.30330902,1.303308 c 0,0 10.0892821,9.6077122 10.0381541,19.6616767 C 12.107108,28.235712 2.0870019,35.655439 2.0870019,35.655439 l -1.38342102,1.36537 -5.39942058,-5.523545 1.241246,-1.489495 c 0,0 7.5013366,-7.732394 7.6237616,-13.976092 C 4.2932919,9.7013205 -3.4545937,1.8314828 -3.4545937,1.8314828 l -1.427433,-1.30330842 z"
            id="path7-7" />`;
        case "RGG": return `<path
            style="display:inline;fill:#${color};fill-opacity:1;stroke:#000000;stroke-width:${strokeWidth};stroke-linecap:square;stroke-dasharray:none;stroke-opacity:1"
            d="M 12.169168,-1.9683241 V 34.031677 H 4.1691679 V -1.9683241 Z"
            id="path6-6" />`;
    }
}