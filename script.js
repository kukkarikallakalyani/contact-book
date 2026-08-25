// ======================================================
// REALISTIC IN-APP PHONE CALLING
// No Android Dialer
// No tel:
// Call stays inside this app
// ======================================================

let contacts =
    JSON.parse(localStorage.getItem("phoneContacts")) || [];

let callHistory =
    JSON.parse(localStorage.getItem("phoneCallHistory")) || [];

let currentCall = null;
let callTimer = null;
let callSeconds = 0;


// ======================================================
// BASIC ELEMENTS
// ======================================================

const contactModal =
    document.getElementById("contactModal");

const contactForm =
    document.getElementById("contactForm");

const nameInput =
    document.getElementById("nameInput");

const phoneInput =
    document.getElementById("phoneInput");

const editContactId =
    document.getElementById("editContactId");


// ======================================================
// INITIAL
// ======================================================

function showTodayDate() {

    const element =
        document.getElementById("todayDate");

    if (!element) return;

    const today = new Date();

    element.textContent =
        today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "short"
        });
}


// ======================================================
// STORAGE
// ======================================================

function saveContacts() {

    localStorage.setItem(
        "phoneContacts",
        JSON.stringify(contacts)
    );
}


function saveCalls() {

    localStorage.setItem(
        "phoneCallHistory",
        JSON.stringify(callHistory)
    );
}


// ======================================================
// INITIAL LETTER
// ======================================================

function getInitial(name) {

    return name
        .trim()
        .charAt(0)
        .toUpperCase();
}


// ======================================================
// SAFE TEXT
// ======================================================

function safeText(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


// ======================================================
// ADD CONTACT
// ======================================================

function openAddContact() {

    if (!contactModal) return;

    contactForm.reset();

    editContactId.value = "";

    document.getElementById(
        "modalTitle"
    ).textContent = "New Contact";

    contactModal.classList.add("show");
}


// ======================================================
// CLOSE CONTACT
// ======================================================

function closeContactModal() {

    if (!contactModal) return;

    contactModal.classList.remove("show");

    contactForm.reset();

    editContactId.value = "";
}


// ======================================================
// SAVE CONTACT
// ======================================================

if (contactForm) {

    contactForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();

            const name =
                nameInput.value.trim();

            const phone =
                phoneInput.value.trim();


            if (!name) {

                alert("Please enter a name.");

                return;
            }


            if (!phone) {

                alert("Please enter a phone number.");

                return;
            }


            if (editContactId.value) {

                const id =
                    Number(
                        editContactId.value
                    );

                const contact =
                    contacts.find(
                        c => c.id === id
                    );


                if (contact) {

                    contact.name = name;

                    contact.phone = phone;

                }

            }

            else {

                contacts.push({

                    id: Date.now(),

                    name: name,

                    phone: phone,

                    favorite: false

                });

            }


            saveContacts();

            closeContactModal();

            renderEverything();

            showPage("contacts");

        }
    );

}


// ======================================================
// EDIT CONTACT
// ======================================================

function editContact(id) {

    const contact =
        contacts.find(
            c => c.id === id
        );


    if (!contact) return;


    editContactId.value =
        contact.id;

    nameInput.value =
        contact.name;

    phoneInput.value =
        contact.phone;


    document.getElementById(
        "modalTitle"
    ).textContent =
        "Edit Contact";


    contactModal.classList.add("show");
}


// ======================================================
// DELETE CONTACT
// ======================================================

function deleteContact(id) {

    const contact =
        contacts.find(
            c => c.id === id
        );


    if (!contact) return;


    if (
        !confirm(
            "Delete " +
            contact.name +
            "?"
        )
    ) return;


    contacts =
        contacts.filter(
            c => c.id !== id
        );


    saveContacts();

    renderEverything();
}


// ======================================================
// FAVORITE
// ======================================================

function toggleFavorite(id) {

    const contact =
        contacts.find(
            c => c.id === id
        );


    if (!contact) return;


    contact.favorite =
        !contact.favorite;


    saveContacts();

    renderEverything();
}


// ======================================================
// CREATE CALL SCREEN
// ======================================================

function createCallScreen(contact) {

    removeCallScreen();


    const screen =
        document.createElement("div");

    screen.id = "callScreen";


    screen.innerHTML = `

        <div class="call-screen">

            <div class="call-top">

                <button id="minimizeCall">
                    ˅
                </button>

                <span>
                    PHONE
                </span>

                <button id="callMore">
                    ⋮
                </button>

            </div>


            <div class="caller-area">

                <div class="large-avatar">
                    ${getInitial(contact.name)}
                </div>


                <h1>
                    ${safeText(contact.name)}
                </h1>


                <p id="callStatus">
                    Calling...
                </p>


                <p id="callNumber">
                    ${safeText(contact.phone)}
                </p>

            </div>


            <div class="ringing-area">

                <div class="ring-circle">
                    📞
                </div>

                <div class="ring-waves"></div>

            </div>


            <div class="call-controls">

                <button id="muteButton"
                        class="call-control">

                    🎙️
                    <small>Mute</small>

                </button>


                <button id="speakerButton"
                        class="call-control">

                    🔊
                    <small>Speaker</small>

                </button>


                <button id="keypadButton"
                        class="call-control">

                    ⌨️
                    <small>Keypad</small>

                </button>


                <button id="addCallButton"
                        class="call-control">

                    👤
                    <small>Add call</small>

                </button>

            </div>


            <div class="end-call-area">

                <button id="endCallButton"
                        class="end-call">

                    📞

                </button>

            </div>

        </div>

    `;


    document.body.appendChild(screen);


    document
        .getElementById("endCallButton")
        .onclick =
        endCall;


    document
        .getElementById("muteButton")
        .onclick =
        toggleMute;


    document
        .getElementById("speakerButton")
        .onclick =
        toggleSpeaker;


    document
        .getElementById("keypadButton")
        .onclick =
        showKeypad;


    document
        .getElementById("addCallButton")
        .onclick =
        function() {

            alert(
                "Add call feature will be added next."
            );

        };


    document
        .getElementById("minimizeCall")
        .onclick =
        function() {

            screen.classList.toggle(
                "minimized"
            );

        };


    startCalling();

}


// ======================================================
// START CALL
// ======================================================

function startCalling() {

    const status =
        document.getElementById(
            "callStatus"
        );


    if (!status) return;


    status.textContent =
        "Calling...";


    setTimeout(
        function() {

            if (!currentCall) return;

            status.textContent =
                "Ringing...";

        },
        1800
    );


    setTimeout(
        function() {

            if (!currentCall) return;

            status.textContent =
                "Connected";

            startTimer();

        },
        4500
    );

}


// ======================================================
// TIMER
// ======================================================

function startTimer() {

    callSeconds = 0;


    const status =
        document.getElementById(
            "callStatus"
        );


    clearInterval(callTimer);


    callTimer =
        setInterval(
            function() {

                callSeconds++;


                if (status) {

                    status.textContent =
                        formatTime(
                            callSeconds
                        );

                }

            },
            1000
        );

}


// ======================================================
// FORMAT TIME
// ======================================================

function formatTime(seconds) {

    const minutes =
        Math.floor(
            seconds / 60
        );

    const remaining =
        seconds % 60;


    return (
        String(minutes)
            .padStart(2, "0")
        +
        ":"
        +
        String(remaining)
            .padStart(2, "0")
    );

}


// ======================================================
// MUTE
// ======================================================

function toggleMute() {

    const button =
        document.getElementById(
            "muteButton"
        );


    if (!button) return;


    button.classList.toggle(
        "active"
    );


    button.querySelector(
        "small"
    ).textContent =
        button.classList.contains(
            "active"
        )
            ? "Muted"
            : "Mute";

}


// ======================================================
// SPEAKER
// ======================================================

function toggleSpeaker() {

    const button =
        document.getElementById(
            "speakerButton"
        );


    if (!button) return;


    button.classList.toggle(
        "active"
    );


    button.querySelector(
        "small"
    ).textContent =
        button.classList.contains(
            "active"
        )
            ? "Speaker On"
            : "Speaker";

}


// ======================================================
// KEYPAD
// ======================================================

function showKeypad() {

    alert(
        "Keypad\n\n1  2  3\n4  5  6\n7  8  9\n*  0  #"
    );

}


// ======================================================
// END CALL
// ======================================================

function endCall() {

    clearInterval(callTimer);


    if (currentCall) {

        callHistory.unshift({

            id: Date.now(),

            name:
                currentCall.name,

            phone:
                currentCall.phone,

            type:
                "Outgoing",

            duration:
                formatTime(
                    callSeconds
                ),

            time:
                new Date().toLocaleTimeString(
                    [],
                    {
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                )

        });


        callHistory =
            callHistory.slice(
                0,
                100
            );


        saveCalls();

    }


    currentCall = null;

    removeCallScreen();

    renderEverything();

    showPage("recents");

}


// ======================================================
// REMOVE CALL SCREEN
// ======================================================

function removeCallScreen() {

    const old =
        document.getElementById(
            "callScreen"
        );


    if (old) {

        old.remove();

    }

}


// ======================================================
// START CALL FROM CONTACT
// ======================================================

function callContact(
    phone,
    name
) {

    if (currentCall) {

        alert(
            "A call is already active."
        );

        return;
    }


    currentCall = {

        name: name,

        phone: phone

    };


    createCallScreen(
        currentCall
    );

}


// ======================================================
// RENDER CONTACTS
// ======================================================

function renderContacts(
    list = contacts
) {

    const container =
        document.getElementById(
            "contactsList"
        );


    if (!container) return;


    container.innerHTML = "";


    if (list.length === 0) {

        container.innerHTML = `

            <div class="empty">

                <div class="empty-icon">
                    👤
                </div>

                <h3>
                    No Contacts
                </h3>

                <p>
                    Add your first contact.
                </p>

            </div>

        `;

        return;
    }


    [...list]
        .sort(
            (a, b) =>
                a.name.localeCompare(
                    b.name
                )
        )
        .forEach(
            contact => {

                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "contact-card";


                card.innerHTML = `

                    <div class="avatar">
                        ${getInitial(contact.name)}
                    </div>


                    <div class="info">

                        <strong>
                            ${safeText(contact.name)}
                        </strong>

                        <small>
                            ${safeText(contact.phone)}
                        </small>

                    </div>


                    <div class="actions">

                        <button
                            class="call">
                            📞
                        </button>


                        <button
                            class="message">
                            💬
                        </button>


                        <button
                            class="favorite">
                            ${
                                contact.favorite
                                ? "⭐"
                                : "☆"
                            }
                        </button>


                        <button
                            class="edit">
                            ✏️
                        </button>


                        <button
                            class="delete">
                            🗑️
                        </button>

                    </div>

                `;


                card.querySelector(
                    ".call"
                ).onclick =
                    () =>
                        callContact(
                            contact.phone,
                            contact.name
                        );


                card.querySelector(
                    ".message"
                ).onclick =
                    () =>
                        openChat(
                            contact
                        );


                card.querySelector(
                    ".favorite"
                ).onclick =
                    () =>
                        toggleFavorite(
                            contact.id
                        );


                card.querySelector(
                    ".edit"
                ).onclick =
                    () =>
                        editContact(
                            contact.id
                        );


                card.querySelector(
                    ".delete"
                ).onclick =
                    () =>
                        deleteContact(
                            contact.id
                        );


                container.appendChild(
                    card
                );

            }
        );

}


// ======================================================
// FAVORITES
// ======================================================

function renderFavorites() {

    const container =
        document.getElementById(
            "favoritesList"
        );


    if (!container) return;


    const favorites =
        contacts.filter(
            c => c.favorite
        );


    container.innerHTML = "";


    if (favorites.length === 0) {

        container.innerHTML = `

            <div class="empty">

                <div class="empty-icon">
                    ⭐
                </div>

                <h3>
                    No Favorites
                </h3>

                <p>
                    Favorite contacts appear here.
                </p>

            </div>

        `;

        return;
    }


    favorites.forEach(
        contact => {

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "contact-card";


            card.innerHTML = `

                <div class="avatar">
                    ${getInitial(contact.name)}
                </div>


                <div class="info">

                    <strong>
                        ${safeText(contact.name)}
                    </strong>

                    <small>
                        ${safeText(contact.phone)}
                    </small>

                </div>


                <div class="actions">

                    <button class="call">
                        📞
                    </button>

                    <button class="message">
                        💬
                    </button>

                </div>

            `;


            card.querySelector(
                ".call"
            ).onclick =
                () =>
                    callContact(
                        contact.phone,
                        contact.name
                    );


            card.querySelector(
                ".message"
            ).onclick =
                () =>
                    openChat(
                        contact
                    );


            container.appendChild(
                card
            );

        }
    );

}


// ======================================================
// recents// ======================================================

function renderRecents() {

    const container =
        document.getElementById(
            "recentsList"
        );


    if (!container) return;


    container.innerHTML = "";


    if (callHistory.length === 0) {

        container.innerHTML = `

            <div class="empty">

                <div class="empty-icon">
                    🕘
                </div>

                <h3>
                    No Recent Calls
                </h3>

                <p>
                    Your calls will appear here.
                </p>

            </div>

        `;

        return;
    }


    callHistory.forEach(
        call => {

            const row =
                document.createElement(
                    "div"
                );


            row.className =
                "call-card";


            row.innerHTML = `

                <div class="avatar">
                    ${getInitial(call.name)}
                </div>


                <div class="call-info">

                    <strong>
                        ${safeText(call.name)}
                    </strong>

                    <small>
                        ${safeText(call.phone)}
                    </small>


                    <div class="call-type">

                        📞
                        ${call.type}
                        ${call.duration
                            ? " • " +
                              call.duration
                            : ""
                        }

                    </div>

                </div>


                <span class="call-time">

                    ${call.time}

                </span>

            `;


            container.appendChild(
                row
            );

        }
    );

}


// ======================================================
// MISSED
// ======================================================

function renderMissed() {

    const container =
        document.getElementById(
            "missedList"
        );


    const count =
        document.getElementById(
            "missedCount"
        );


    if (!container) return;


    const missed =
        callHistory.filter(
            c =>
                c.type ===
                "Missed"
        );


    if (count) {

        count.textContent =
            missed.length;

    }


    container.innerHTML = "";


    if (missed.length === 0) {

        container.innerHTML = `

            <div class="empty">

                <div class="empty-icon">
                    ✓
                </div>

                <h3>
                    No Missed Calls
                </h3>

                <p>
                    No missed calls.
                </p>

            </div>

        `;

        return;
    }


    missed.forEach(
        call => {

            const row =
                document.createElement(
                    "div"
                );


            row.className =
                "call-card";


            row.innerHTML = `

                <div class="avatar">
                    ${getInitial(call.name)}
                </div>


                <div class="call-info">

                    <strong>
                        ${safeText(call.name)}
                    </strong>

                    <small>
                        ${safeText(call.phone)}
                    </small>


                    <div class="call-type missed">
                        ❌ Missed call
                    </div>

                </div>


                <span class="call-time">
                    ${call.time}
                </span>

            `;


            container.appendChild(
                row
            );

        }
    );

}


// ======================================================
// IN-APP CHAT
// ======================================================

function openChat(contact) {

    let messages =
        JSON.parse(
            localStorage.getItem(
                "chat_" + contact.id
            )
        ) || [];


    removeChatScreen();


    const screen =
        document.createElement(
            "div"
        );


    screen.id =
        "chatScreen";


    screen.innerHTML = `

        <div class="chat-screen">

            <div class="chat-header">

                <button id="closeChat">
                    ‹
                </button>


                <div class="chat-avatar">

                    ${getInitial(contact.name)}

                </div>


                <div class="chat-person">

                    <strong>
                        ${safeText(contact.name)}
                    </strong>

                    <small>
                        Online
                    </small>

                </div>


                <button id="chatCall">
                    📞
                </button>

            </div>


            <div
                id="messagesArea"
                class="messages-area">
            </div>


            <div class="message-input-area">

                <input
                    id="messageInput"
                    type="text"
                    placeholder="Message..."
                >


                <button id="sendMessage">
                    ➤
                </button>

            </div>

        </div>

    `;


    document.body.appendChild(
        screen
    );


    renderMessages(
        messages
    );


    document
        .getElementById("closeChat")
        .onclick =
        removeChatScreen;


    document
        .getElementById("chatCall")
        .onclick =
        () =>
            callContact(
                contact.phone,
                contact.name
            );


    document
        .getElementById("sendMessage")
        .onclick =
        function() {

            const input =
                document.getElementById(
                    "messageInput"
                );


            const text =
                input.value.trim();


            if (!text) return;


            messages.push({

                text: text,

                sender: "me",

                time:
                    new Date()
                        .toLocaleTimeString(
                            [],
                            {
                                hour: "2-digit",
                                minute: "2-digit"
                            }
                        )

            });


            localStorage.setItem(
                "chat_" + contact.id,
                JSON.stringify(
                    messages
                )
            );


            input.value = "";


            renderMessages(
                messages
            );

        };

}


// ======================================================
// RENDER CHAT
// ======================================================

function renderMessages(
    messages
) {

    const area =
        document.getElementById(
            "messagesArea"
        );


    if (!area) return;


    area.innerHTML = "";


    messages.forEach(
        message => {

            const bubble =
                document.createElement(
                    "div"
                );


            bubble.className =
                message.sender === "me"
                    ? "message-bubble sent"
                    : "message-bubble received";


            bubble.innerHTML = `

                <span>
                    ${safeText(message.text)}
                </span>

                <small>
                    ${message.time}
                </small>

            `;


            area.appendChild(
                bubble
            );

        }
    );


    area.scrollTop =
        area.scrollHeight;

}


// ======================================================
// REMOVE CHAT
// ======================================================

function removeChatScreen() {

    const screen =
        document.getElementById(
            "chatScreen"
        );


    if (screen) {

        screen.remove();

    }

}


// ======================================================
// SEARCH
// ======================================================

const searchInput =
    document.getElementById(
        "searchInput"
    );


if (searchInput) {

    searchInput.addEventListener(
        "input",
        function() {

            const query =
                this.value
                    .toLowerCase()
                    .trim();


            const results =
                contacts.filter(
                    contact =>
                        contact.name
                            .toLowerCase()
                            .includes(query)
                        ||
                        contact.phone
                            .includes(query)
                );


            showPage(
                "contacts"
            );


            renderContacts(
                results
            );

        }
    );

}


// ======================================================
// NAVIGATION
// ======================================================

function showPage(pageName) {

    document
        .querySelectorAll(".page")
        .forEach(
            page =>
                page.classList.remove(
                    "active"
                )
        );


    const page =
        document.getElementById(
            pageName + "Page"
        );


    if (page) {

        page.classList.add(
            "active"
        );

    }


    document
        .querySelectorAll(".nav")
        .forEach(
            nav =>
                nav.classList.toggle(
                    "active",
                    nav.dataset.page ===
                    pageName
                )
        );


    const floating =
        document.getElementById(
            "floatingAdd"
        );


    if (floating) {

        floating.style.display =
            pageName === "contacts"
                ? "flex"
                : "none";

    }

}


// ======================================================
// NAV BUTTONS
// ======================================================

document
    .querySelectorAll(".nav")
    .forEach(
        nav => {

            nav.onclick =
                () =>
                    showPage(
                        nav.dataset.page
                    );

        }
    );


// ======================================================
// ADD BUTTONS
// ======================================================

const addContact =
    document.getElementById(
        "addContact"
    );


if (addContact) {

    addContact.onclick =
        openAddContact;

}


const floatingAdd =
    document.getElementById(
        "floatingAdd"
    );


if (floatingAdd) {

    floatingAdd.onclick =
        openAddContact;

}


// ======================================================
// CLOSE MODAL
// ======================================================

const closeModal =
    document.getElementById(
        "closeModal"
    );


if (closeModal) {

    closeModal.onclick =
        closeContactModal;

}


// ======================================================
// DARK MODE
// ======================================================

const darkButton =
    document.getElementById(
        "darkModeButton"
    );


if (darkButton) {

    darkButton.onclick =
        function() {

            document.body.classList.toggle(
                "dark"
            );


            localStorage.setItem(
                "phoneDarkMode",
                document.body.classList.contains(
                    "dark"
                )
            );

        };

}


if (
    localStorage.getItem(
        "phoneDarkMode"
    ) === "true"
) {

    document.body.classList.add(
        "dark"
    );

}


// ======================================================
// SORT
// ======================================================

const sortButton =
    document.getElementById(
        "sortContactsButton"
    );


if (sortButton) {

    sortButton.onclick =
        function() {

            contacts.sort(
                (a, b) =>
                    a.name.localeCompare(
                        b.name
                    )
            );


            saveContacts();

            renderEverything();

            showPage(
                "contacts"
            );

        };

}


//======================================================
// CLEAR RECENTS
// ======================================================

const clearRecents =
    document.getElementById(
        "clearRecents"
    );


if (clearRecents) {

    clearRecents.onclick =
        function() {

            if (!callHistory.length) {

                alert(
                    "No recent calls."
                );

                return;
            }


            if (
                confirm(
                    "Clear all recent calls?"
                )
            ) {

                callHistory = [];

                saveCalls();

                renderEverything();

            }

        };

}


// ======================================================
// CLEAR HISTORY
// ======================================================

const clearHistory =
    document.getElementById(
        "clearHistoryButton"
    );


if (clearHistory) {

    clearHistory.onclick =
        function() {

            if (
                confirm(
                    "Clear all call history?"
                )
            ) {

                callHistory = [];

                saveCalls();

                renderEverything();

            }

        };

}


// ======================================================
// RENDER EVERYTHING
// ======================================================

function renderEverything() {

    renderContacts();

    renderFavorites();

    renderRecents();

    renderMissed();

}


// ======================================================
// START APP
// ======================================================

showTodayDate();

renderEverything();

showPage(
    "recents"
);