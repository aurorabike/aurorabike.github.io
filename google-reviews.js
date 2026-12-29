(() => {
  const section = document.querySelector("[data-google-reviews]");
  if (!section) return;

  const status = document.getElementById("google-reviews-status");
  const list = document.getElementById("google-review-list");
  const apiKey = typeof window.AURORABIKE_GOOGLE_MAPS_API_KEY === "string"
    ? window.AURORABIKE_GOOGLE_MAPS_API_KEY.trim()
    : "";
  const language = document.documentElement.lang || "en";
  const messages = {
    en: {
      setup: "Live reviews are not connected yet. See the latest reviews on Google.",
      loading: "Loading recent Google reviews…",
      heading: "Recent Google reviews",
      empty: "No recent positive review text is available from Google right now.",
      error: "Google reviews could not be loaded. Please try the Google link above.",
      count: (value) => `Based on ${value} Google reviews`,
      reviewer: "Google reviewer",
      stars: (value) => `${value} out of 5 stars`
    },
    fi: {
      setup: "Arvostelusyötettä ei ole vielä yhdistetty. Katso uusimmat arvostelut Googlesta.",
      loading: "Ladataan uusimpia Google-arvosteluja…",
      heading: "Uusimmat Google-arvostelut",
      empty: "Googlelta ei ole juuri nyt saatavilla uusia myönteisiä arvostelutekstejä.",
      error: "Google-arvosteluja ei voitu ladata. Kokeile yllä olevaa Google-linkkiä.",
      count: (value) => `Perustuu ${value} Google-arvosteluun`,
      reviewer: "Google-arvostelija",
      stars: (value) => `${value} tähteä viidestä`
    },
    zh: {
      setup: "动态评价尚未连接，请在 Google 查看最新评价。",
      loading: "正在加载最新 Google 评价…",
      heading: "近期 Google 评价",
      empty: "Google 暂无近期正面评价内容。",
      error: "无法加载 Google 评价，请点击上方 Google 链接查看。",
      count: (value) => `基于 ${value} 条 Google 评价`,
      reviewer: "Google 用户",
      stars: (value) => `五星评分：${value} 星（满分 5 星）`
    }
  };
  const copy = messages[language.slice(0, 2)] || messages.en;
  const stars = section.querySelector(".google-stars");
  const reviewLink = section.querySelector(".google-reviews-link");
  const fallbackReviewsUrl = reviewLink.href;

  function setStatus(message) {
    status.textContent = message;
  }

  function loadMapsApi() {
    return new Promise((resolve, reject) => {
      const callbackName = "auroraBikeGoogleMapsReady";
      const script = document.createElement("script");
      window[callbackName] = () => {
        delete window[callbackName];
        resolve();
      };
      script.async = true;
      script.onerror = () => {
        delete window[callbackName];
        reject(new Error("Google Maps JavaScript API failed to load."));
      };
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places&v=weekly&callback=${callbackName}`;
      document.head.append(script);
    });
  }

  function createReviewCard(review) {
    const card = document.createElement("article");
    card.className = "google-review-card";

    const starsText = document.createElement("span");
    starsText.className = "google-stars";
    starsText.setAttribute("aria-label", copy.stars(review.rating));
    starsText.textContent = `${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`;

    const quote = document.createElement("blockquote");
    quote.textContent = review.text;

    const footer = document.createElement("footer");
    const authorName = document.createElement("span");
    authorName.textContent = review.authorAttribution?.displayName || copy.reviewer;
    const attributionUrl = review.authorAttribution?.uri;
    if (attributionUrl && /^https:\/\/[^/]/i.test(attributionUrl)) {
      const authorLink = document.createElement("a");
      authorLink.href = attributionUrl;
      authorLink.target = "_blank";
      authorLink.rel = "noopener noreferrer";
      authorLink.append(authorName);
      footer.append(authorLink);
    } else {
      footer.append(authorName);
    }
    if (review.publishTime) {
      const date = document.createElement("time");
      const published = new Date(review.publishTime);
      if (!Number.isNaN(published.getTime())) {
        date.dateTime = published.toISOString();
        date.textContent = new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(published);
        footer.append(date);
      }
    }

    card.append(starsText, quote, footer);
    return card;
  }

  async function renderReviews() {
    await loadMapsApi();
    const { Place } = await google.maps.importLibrary("places");
    const { places } = await Place.searchByText({
      textQuery: "Aurora Bike, Vieraskuja 5, 02770 Espoo, Finland",
      fields: ["displayName", "formattedAddress", "rating", "userRatingCount", "reviews"],
      language,
      region: "FI",
      maxResultCount: 1
    });
    const place = places.find((candidate) =>
      candidate.displayName?.toLocaleLowerCase().includes("aurora bike") &&
      candidate.formattedAddress?.toLocaleLowerCase().includes("espoo")
    );
    if (!place) throw new Error("The Aurora Bike Google Maps listing could not be found.");

    if (Number.isFinite(place.rating)) {
      document.getElementById("google-review-score").textContent = place.rating.toFixed(1);
      stars.setAttribute("aria-label", copy.stars(place.rating));
    }
    if (Number.isInteger(place.userRatingCount)) {
      document.getElementById("google-review-count").textContent = copy.count(place.userRatingCount);
    }

    const reviews = (place.reviews || [])
      .filter((review) => Number.isInteger(review.rating) && review.rating >= 4 && review.text)
      .sort((left, right) => new Date(right.publishTime || 0) - new Date(left.publishTime || 0))
      .slice(0, 3);
    list.replaceChildren();
    if (!reviews.length) {
      setStatus(copy.empty);
      return;
    }

    const heading = document.createElement("h3");
    heading.className = "google-review-list-title";
    heading.textContent = copy.heading;
    list.append(heading, ...reviews.map(createReviewCard));
    setStatus("");
  }

  if (!apiKey) {
    setStatus(copy.setup);
    return;
  }

  setStatus(copy.loading);
  renderReviews().catch((error) => {
    console.error("Could not load Google reviews.", error);
    setStatus(copy.error);
  });
})();
