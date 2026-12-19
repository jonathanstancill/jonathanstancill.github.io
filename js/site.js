(function () {
  "use strict";
  /* Footer year. */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* Public contact email. Leave empty to keep the email link hidden.
     To show it, put the address between the quotes, for example "name@example.com". */
  var EMAIL = "";
  if (EMAIL) {
    document.querySelectorAll("[data-email]").forEach(function (li) {
      var a = li.querySelector("a");
      a.href = "mailto:" + EMAIL;
      a.textContent = "Email";
      li.hidden = false;
    });
  }
})();
