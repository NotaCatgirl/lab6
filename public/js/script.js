let authorLinks = document.querySelectorAll(".author-link");
for (let authorLink of authorLinks) {
  authorLink.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo(e) {
  e.preventDefault();
  let authorId = e.currentTarget.dataset.authorId;
  if (!authorId) {
    return;
  }

  var myModal = new bootstrap.Modal(document.getElementById("authorModal"));
  myModal.show();

  let url = `/api/author/${authorId}`;
  let response = await fetch(url);
  if (!response.ok) {
    document.getElementById("authorInfo").innerHTML =
      "Unable to load author information.";
    return;
  }
  let data = await response.json();
  let authorInfo = document.getElementById("authorInfo");
  if (!Array.isArray(data) || data.length === 0) {
    authorInfo.innerHTML = "No author information found.";
    return;
  }
  authorInfo.innerHTML = `<h1>${data[0].firstName} ${data[0].lastName}</h1>`;
  authorInfo.innerHTML += `<p>${data[0].biography}</p>`;
  authorInfo.innerHTML += `<p>Born: ${data[0].birthYear}</p>`;
  authorInfo.innerHTML += `<p>Died: ${data[0].deathYear}</p>`;
  authorInfo.innerHTML += `<img src="${data[0].portrait}" width="200px"><br>`;
}
