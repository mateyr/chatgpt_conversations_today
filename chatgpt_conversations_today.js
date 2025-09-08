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

  let db;

  const DBOpenRequest = window.indexedDB.open(DB_NAME, DB_VERSION);
  // TODO: Implement handling of database version changes later

  // Register two event handlers to act on the database being opened successfully, or not
  DBOpenRequest.onerror = (event) => {
    console.error("Error loading database.");
  };

  DBOpenRequest.onsuccess = async (event) => {
    console.log("Database initialised.");

    // Store the result of opening the database in the db variable.
    db = DBOpenRequest.result;

    const conversationsToday = await getConversationsToday();

    console.log(conversationsToday);
  };

  // TODO: Filter only today's conversations
  async function getConversationsToday() {
    return new Promise((resolve, reject) => {
      const conversationsStore = db
        .transaction(DB_STORE_NAME)
        .objectStore(DB_STORE_NAME);

      const request = conversationsStore.getAll();

      request.onsuccess = (event) => {
        const conversations = event.target.result;

        resolve(conversations);
      };
    });
  }
})();
