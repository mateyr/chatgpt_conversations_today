// ==UserScript==
// @name         New Userscript
// @namespace    http://tampermonkey.net/
// @version      2025-09-07
// @description  try to take over the world!
// @author       You
// @match        http://*/*
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const DB_NAME = "ConversationsDatabase";
  const DB_VERSION = 10;
  const DB_STORE_NAME = "conversations";

  function todayUnixRangeSeconds() {
    const now = new Date();
    const start =
      new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 1000;
    return { start, end: start + 86400 };
  }

  function filterConversationsUpdatedToday(conversations) {
    const { start, end } = todayUnixRangeSeconds();
    return conversations.filter(
      (c) => !c.isArchived && c.updateTime >= start && c.updateTime < end,
    );
  }

  /** Turnos de usuario van en índices impares. */
  function userTurnMessages(messages) {
    return messages.filter((_, index) => index % 2 !== 0);
  }

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onerror = () => reject(new Error("Error loading database."));
      request.onupgradeneeded = () => {
        // Añadir object stores / índices aquí cuando se use DB_VERSION.
      };
      request.onsuccess = () => resolve(request.result);
    });
  }

  function getAllConversations(db) {
    return new Promise((resolve, reject) => {
      const store = db.transaction(DB_STORE_NAME).objectStore(DB_STORE_NAME);
      const request = store.getAll();
      request.onerror = () => reject(new Error("Error reading conversations."));
      request.onsuccess = (event) => resolve(event.target.result);
    });
  }

  async function getConversationsToday(db) {
    const all = await getAllConversations(db);
    return filterConversationsUpdatedToday(all);
  }

  async function main() {
    try {
      const db = await openDatabase();
      console.log("Database initialised.");

      const conversationsToday = await getConversationsToday(db);
      const conversationsTodayQuestions = conversationsToday.map((conv) =>
        userTurnMessages(conv.messages),
      );

      console.log(conversationsTodayQuestions);
    } catch (err) {
      console.error(err.message ?? err);
    }
  }

  main();
})();
