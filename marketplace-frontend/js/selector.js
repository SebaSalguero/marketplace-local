let selectorItems = [];
let selectorFiltered = [];
let selectorSelected = null;
let selectorCallback = null;

function openSelector({

    title = "Seleccionar",

    items = [],

    selected = null,

    onSelect = null

}){

    selectorItems = items;
    selectorFiltered = [...items];
    selectorSelected = selected;
    selectorCallback = onSelect;

    if(!document.getElementById("selectorOverlay")){

        createSelector();

    }

    document.getElementById("selectorTitle").textContent =
        title;

    document.getElementById("selectorSearch").value = "";

    renderSelectorItems();

    document
        .getElementById("selectorOverlay")
        .classList.add("show");

}

function createSelector(){

    document.body.insertAdjacentHTML(

        "beforeend",

        `

        <div
            id="selectorOverlay"
            class="selector-overlay">

            <div class="selector-modal">

                <div class="selector-header">

                    <h3 id="selectorTitle"></h3>

                    <span
                        class="selector-close"
                        onclick="closeSelector()">

                        ×

                    </span>

                </div>

                <div class="selector-search">

                    <input
                        id="selectorSearch"
                        type="text"
                        placeholder="Buscar...">

                </div>

                <div
                    id="selectorList"
                    class="selector-list">

                </div>

                <div class="selector-footer">

                    <button
                        onclick="confirmSelector()">

                        Aceptar

                    </button>

                </div>

            </div>

        </div>

        `

    );

    document
        .getElementById("selectorSearch")
        .addEventListener(

            "input",

            searchSelector

        );

}

function renderSelectorItems(){

    const list =
        document.getElementById("selectorList");

    list.innerHTML = "";

    selectorFiltered.forEach(item=>{

        list.innerHTML += `

            <div

                class="selector-item

                ${selectorSelected == item.id

                    ? "selected"

                    : ""}

                "

                onclick="selectItem(${item.id})"

            >

                ${item.name}

            </div>

        `;

    });

}

function selectItem(id){

    selectorSelected = id;

    renderSelectorItems();

}

function searchSelector(){

    const text =

        document
            .getElementById("selectorSearch")
            .value
            .toLowerCase();

    selectorFiltered =

        selectorItems.filter(item=>

            item.name
                .toLowerCase()
                .includes(text)

        );

    renderSelectorItems();

}

function confirmSelector(){

    const item =

        selectorItems.find(

            x => x.id == selectorSelected

        );

    if(item && selectorCallback){

        selectorCallback(item);

    }

    closeSelector();

}

function closeSelector(){

    document
        .getElementById("selectorOverlay")
        .classList.remove("show");

}

function refreshCustomSelect(id){

    const select =
        document.getElementById(id);

    if(!select) return;

    const wrapper =
        select.parentElement;

    const selected =
        wrapper.querySelector(".select-selected");

    if(!selected) return;

    const option =
        select.options[select.selectedIndex];

    if(option){

        selected.textContent =
            option.textContent;

    }

}


