window.APP_GUIDE = {
  "status": "mapped",
  "summary": "The outline was built from the routes in src/App.tsx, the header in src/components/Layout.tsx, the auth guards in src/lib/auth.tsx and the 31 outcome sources supplied. The only navigation candidate is the header heart (menu 1), which opens /feed. Create, Story of Space and About are header text links with no icons. Review, Accounts and Stats only appear for admins. /create needs an account and sends guests to /login?mode=signup. /app/* and /index.html redirect to /. Unknown paths show a not-found page that links to the feed. The header banner says payments and sign-in aren't live yet, so the lollipop purchases and print orders may only be previews. Writers should confirm this from the Convex sources. Nothing was run.",
  "name": "7erz",
  "accent": "#6B8F71",
  "intro": "7erz turns your photos, stories and greetings into stickers, postcards and cards that you can keep, print or share on the live feed.",
  "overview": "\u003csection\u003e\u003ch2\u003ePersonalize your moments\u003c/h2\u003e\u003cp\u003e7erz turns a photo, a favorite piece or a few kind words into something you can hold or share. You pick a template, add your pictures and story, and 7erz makes a sticker, postcard or greeting card. Then you decide what happens to it.\u003c/p\u003e\u003col class=\"flow\"\u003e\u003cli\u003e\u003ca href=\"#templates\"\u003ePick a template\u003c/a\u003e\u003c/li\u003e\u003cli\u003e\u003ca href=\"#add-template-photos\"\u003eAdd your pictures and story\u003c/a\u003e\u003c/li\u003e\u003cli\u003e\u003ca href=\"#generate-sticker\"\u003eGenerate it\u003c/a\u003e\u003c/li\u003e\u003cli\u003e\u003ca href=\"#creation-page\"\u003eKeep, share or print it\u003c/a\u003e\u003c/li\u003e\u003c/ol\u003e\u003c/section\u003e\u003csection class=\"grid\"\u003e\u003cdiv\u003e\u003ch3\u003eJust looking?\u003c/h3\u003e\u003cp\u003eTap the heart at the top to open the \u003ca href=\"#live-feed\"\u003elive feed\u003c/a\u003e, or read the \u003ca href=\"#story-of-space\"\u003eStory of Space\u003c/a\u003e.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch3\u003eReady to make\u003c/h3\u003e\u003cp\u003eTry a \u003ca href=\"#make-story-postcard\"\u003estory postcard\u003c/a\u003e, a \u003ca href=\"#make-greeting-card\"\u003edigital greeting card\u003c/a\u003e or your own version of a \u003ca href=\"#edit-postcard-design\"\u003epostcard design\u003c/a\u003e.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch3\u003eAlready made one\u003c/h3\u003e\u003cp\u003eFind it in \u003ca href=\"#your-library\"\u003eYour library\u003c/a\u003e, \u003ca href=\"#send-to-live-feed\"\u003esend it to the live feed\u003c/a\u003e or \u003ca href=\"#order-prints\"\u003eorder prints\u003c/a\u003e.\u003c/p\u003e\u003c/div\u003e\u003c/section\u003e\u003caside class=\"callout\"\u003e\u003cp\u003e\u003cstrong\u003eLollipops\u003c/strong\u003e are what you spend in 7erz. Some templates cost lollipops to unlock, and you can see your balance in the pill at the top. \u003ca href=\"#lollipops\"\u003eLearn how lollipops work\u003c/a\u003e.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003e\u003csmall\u003eRunning 7erz? The \u003ca href=\"#review-submissions\"\u003ereview\u003c/a\u003e, \u003ca href=\"#accounts\"\u003eaccounts\u003c/a\u003e and \u003ca href=\"#visit-stats\"\u003estats\u003c/a\u003e pages are admin-only.\u003c/small\u003e\u003c/p\u003e",
  "chapters": [
    {
      "icon": "heart",
      "title": "Explore 7erz",
      "topics": [
        "live-feed",
        "welcome-screen",
        "story-of-space",
        "about",
        "language-switch"
      ]
    },
    {
      "icon": "sparkles",
      "title": "Make a creation",
      "topics": [
        "templates",
        "add-template-photos",
        "edit-postcard-design",
        "make-story-postcard",
        "make-greeting-card",
        "generate-sticker"
      ]
    },
    {
      "icon": "image",
      "title": "Your creations",
      "topics": [
        "creation-page",
        "your-library",
        "order-prints"
      ]
    },
    {
      "icon": "wallet",
      "title": "Lollipops",
      "topics": [
        "lollipops"
      ]
    },
    {
      "icon": "circle-user-round",
      "title": "Your account",
      "topics": [
        "log-in",
        "log-out"
      ]
    },
    {
      "icon": "shield-check",
      "title": "Running 7erz",
      "topics": [
        "review-submissions",
        "accounts",
        "visit-stats",
        "preview-site"
      ]
    }
  ],
  "entries": [
    {
      "goals": [
        "browse the live feed",
        "see stickers other people shared",
        "go back to the home page",
        "watch the sticker reel",
        "open a sticker from the feed"
      ],
      "icon": "heart",
      "id": "live-feed",
      "title": "Live feed",
      "summary": "The live feed is the home page, showing a rolling reel of approved stickers with ways to share, create and listen.",
      "parent": "",
      "keywords": [
        "Live feed",
        "heart logo",
        "Upload your sticker",
        "Create your sticker",
        "Soundtrack",
        "sticker reel",
        "home page",
        "/feed"
      ],
      "related": [
        "your-library",
        "share-to-feed",
        "send-to-live-feed"
      ],
      "routes": [
        "/feed"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eThe heart of 7erz\u003c/h2\u003e\u003cp\u003eThe live feed is where everyone lands after the \u003ca href=\"#welcome-screen\"\u003ewelcome screen\u003c/a\u003e. There is no separate tab for it: the \u003cstrong\u003eheart logo\u003c/strong\u003e at the top of every page leads here, and it beats each time you move to a new page.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eWhat the reel shows\u003c/h3\u003e\u003cp\u003eA single round sticker fills the reel, then slides up and away every \u003cstrong\u003e2.4 seconds\u003c/strong\u003e to make room for the next one.\u003c/p\u003e\u003col class=\"flow\"\u003e\u003cli\u003e\u003cstrong\u003eShared stickers\u003c/strong\u003e\u003cbr\u003eUp to 8 of the newest stickers a moderator has approved. Tapping one opens its \u003ca href=\"#creation-page\"\u003ecreation page\u003c/a\u003e.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eFounders' stickers\u003c/strong\u003e\u003cbr\u003eNine stickers from the 7erz team, such as \u003cem\u003ePanda in a supermarket\u003c/em\u003e and \u003cem\u003eMostarr spray-can skull\u003c/em\u003e. These are pictures only and can't be opened.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eBack to the start\u003c/strong\u003e\u003cbr\u003eThe reel loops forever while the tab is visible.\u003c/li\u003e\u003c/ol\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eWhen the browser tab is hidden, the reel pauses. If the device asks for reduced motion, stickers fade in and out instead of sliding.\u003c/p\u003e\u003c/aside\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eAround the reel\u003c/h3\u003e\u003cdiv class=\"grid\"\u003e\u003cdiv\u003e\u003ch4\u003eUpload your sticker\u003c/h4\u003e\u003cp\u003eOpens the dialog for putting a finished sticker up for review. See \u003ca href=\"#share-to-feed\"\u003eUpload a finished sticker to the feed\u003c/a\u003e.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eCreate your sticker\u003c/h4\u003e\u003cp\u003eStarts a brand-new sticker from a photo. See \u003ca href=\"#generate-sticker\"\u003eGenerate my sticker\u003c/a\u003e.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eSoundtrack\u003c/h4\u003e\u003cp\u003eOpens the 7erz music in a new tab.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eYour library\u003c/h4\u003e\u003cp\u003eAppears further down once you have saved creations on this device. See \u003ca href=\"#your-library\"\u003eYour library\u003c/a\u003e.\u003c/p\u003e\u003c/div\u003e\u003c/div\u003e\u003cp\u003e\u003csmall\u003eThe intro line reads: “Turn a photo into a sticker with your vibe. Digital stickers are always free.”\u003c/small\u003e\u003c/p\u003e\u003c/section\u003e\u003cdetails\u003e\u003csummary\u003eWhy isn't my sticker in the reel yet?\u003c/summary\u003e\u003cp\u003eOnly approved stickers appear here. Sending something puts it in the queue for \u003ca href=\"#review-submissions\"\u003emoderator review\u003c/a\u003e, and it only joins the reel after it's \u003ca href=\"#approve-submission\"\u003eapproved\u003c/a\u003e.\u003c/p\u003e\u003c/details\u003e",
      "checks": [
        "With one approved shared sticker, the reel shows it before the nine founder stickers and tapping it opens its creation page.",
        "Pressing the heart in the header from any page returns to the live feed."
      ],
      "sources": [
        "src/pages/Home.tsx",
        "src/components/Layout.tsx",
        "src/components/Heart.tsx"
      ]
    },
    {
      "goals": [
        "upload a finished sticker to the feed",
        "share a sticker from my phone",
        "send a saved sticker to the feed for review",
        "post my own sticker image to the live feed",
        "pick a library sticker to share"
      ],
      "icon": "upload",
      "id": "share-to-feed",
      "title": "Upload a finished sticker to the feed",
      "summary": "The feed's Upload your sticker dialog sends a finished image from your phone or library for moderator review.",
      "parent": "live-feed",
      "keywords": [
        "Upload your sticker",
        "Put a sticker on the live feed",
        "Upload from your phone",
        "Choose from your library",
        "Send",
        "Sent for review",
        "share sticker",
        "submit to feed"
      ],
      "related": [
        "send-to-live-feed",
        "review-submissions"
      ],
      "routes": [
        "/feed"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eShare something you already have\u003c/h2\u003e\u003cp\u003eThis dialog is for stickers that are \u003cstrong\u003ealready finished\u003c/strong\u003e. To make a new one from a photo, use \u003ca href=\"#generate-sticker\"\u003eCreate your sticker\u003c/a\u003e instead.\u003c/p\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eYou need an account. If you're signed out, \u003cstrong\u003eUpload your sticker\u003c/strong\u003e shows \u003cem\u003eSign up to share your sticker\u003c/em\u003e and brings you back to the feed afterwards. See \u003ca href=\"#log-in\"\u003eLog in or sign up\u003c/a\u003e.\u003c/p\u003e\u003c/aside\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eTwo ways in\u003c/h3\u003e\u003cp\u003eThe dialog is titled \u003cstrong\u003ePut a sticker on the live feed\u003c/strong\u003e and offers:\u003c/p\u003e\u003cdiv class=\"tabs\"\u003e\u003cdetails\u003e\u003csummary\u003eUpload from your phone\u003c/summary\u003e\u003cp\u003eChoose a JPG, PNG, HEIC or WebP image. It is used as it is, without styling.\u003c/p\u003e\u003col class=\"steps\"\u003e\u003cli\u003ePick the file. The option changes to \u003cem\u003eUploading...\u003c/em\u003e.\u003c/li\u003e\u003cli\u003eThe image is fitted to the round sticker's square, and location data is removed.\u003c/li\u003e\u003cli\u003eIt's added to your library and sent for review at the same time.\u003c/li\u003e\u003c/ol\u003e\u003cp\u003e\u003csmall\u003eIf the browser can't open the photo, you'll be asked to choose a JPG or PNG.\u003c/small\u003e\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eChoose from your library\u003c/summary\u003e\u003cp\u003eThe option shows how many you have, e.g. \u003cem\u003e3 saved stickers\u003c/em\u003e. Tap a sticker to send it.\u003c/p\u003e\u003ctable\u003e\u003ccaption\u003eLabels under each sticker\u003c/caption\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eLabel\u003c/th\u003e\u003cth\u003eMeaning\u003c/th\u003e\u003cth\u003eTappable?\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eSend\u003c/td\u003e\u003ctd\u003eNot shared yet\u003c/td\u003e\u003ctd\u003eYes\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003e✓ Sent for review\u003c/td\u003e\u003ctd\u003eWaiting for a moderator\u003c/td\u003e\u003ctd\u003eNo, faded\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003e✓ On the live feed\u003c/td\u003e\u003ctd\u003eApproved and in the reel\u003c/td\u003e\u003ctd\u003eNo, faded\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003cp\u003eWith an empty library, you'll see \u003cem\u003eMake a sticker\u003c/em\u003e instead.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eWhat happens next\u003c/h3\u003e\u003col class=\"flow\"\u003e\u003cli\u003eToast: “Sent! We'll check it before it goes on the live feed.”\u003c/li\u003e\u003cli\u003eThe dialog closes.\u003c/li\u003e\u003cli\u003eA moderator \u003ca href=\"#approve-submission\"\u003eapproves\u003c/a\u003e or \u003ca href=\"#remove-submission\"\u003eremoves\u003c/a\u003e it.\u003c/li\u003e\u003cli\u003eIf approved, it joins the \u003ca href=\"#live-feed\"\u003elive feed\u003c/a\u003e reel.\u003c/li\u003e\u003c/ol\u003e\u003cp\u003eYou can also send a single creation from its own page with \u003ca href=\"#send-to-live-feed\"\u003eSend to live feed\u003c/a\u003e.\u003c/p\u003e\u003c/section\u003e",
      "checks": [
        "Signed out, pressing Upload your sticker shows the Sign up to share your sticker prompt instead of the dialog.",
        "After uploading a PNG from the phone, the toast says it was sent and the dialog closes."
      ],
      "sources": [
        "src/components/ShareToFeed.tsx",
        "src/pages/Home.tsx"
      ]
    },
    {
      "goals": [
        "enter the site from the welcome screen",
        "open the live feed from the start page",
        "find where to click first",
        "go to the story from the opening screen"
      ],
      "icon": "house",
      "id": "welcome-screen",
      "title": "Welcome screen",
      "summary": "The first screen shows the musical 7erz heart and a story link, with handwritten hints if you wait.",
      "parent": "",
      "keywords": [
        "splash",
        "Enter 7erz",
        "What's your story?",
        "Yes, you click here",
        "or here",
        "start page",
        "landing",
        "logo animation"
      ],
      "related": [
        "live-feed",
        "story-of-space"
      ],
      "routes": [
        "/",
        "/app/*",
        "/index.html"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eTwo ways in\u003c/h2\u003e\u003cp\u003eThe welcome screen is deliberately bare: no header, no menu, just the 7erz heart on a bone-coloured background with its soundwave pulsing once through the bars.\u003c/p\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch3\u003eThe heart\u003c/h3\u003e\u003cp\u003eLabelled \u003cem\u003eEnter 7erz\u003c/em\u003e. Opens the \u003ca href=\"#live-feed\"\u003elive feed\u003c/a\u003e.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch3\u003eWhat's your story?\u003c/h3\u003e\u003cp\u003eHandwritten capitals in sage. Opens \u003ca href=\"#story-of-space\"\u003eStory of Space\u003c/a\u003e.\u003c/p\u003e\u003c/div\u003e\u003c/div\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eIf nobody clicks\u003c/h3\u003e\u003cp\u003eVisitors who hesitate get a nudge in handwriting with hand-drawn arrows.\u003c/p\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003e0 to 5 seconds\u003c/summary\u003e\u003cp\u003eOnly the heart and the link.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003e5 seconds idle\u003c/summary\u003e\u003cp\u003eA note beside the heart: \u003cstrong\u003e“Yes, you click here”\u003c/strong\u003e.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003e6.6 seconds\u003c/summary\u003e\u003cp\u003eA second note under the link: \u003cstrong\u003e“or here”\u003c/strong\u003e.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003e10.6 seconds\u003c/summary\u003e\u003cp\u003eBoth notes fade, and the 5-second wait starts again.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003cp\u003eAny tap, click or key press hides the notes and restarts the wait. In Arabic the notes and arrows are mirrored.\u003c/p\u003e\u003c/section\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eOld bookmarks from the previous site, anything under \u003cem\u003e/app/\u003c/em\u003e or \u003cem\u003e/index.html\u003c/em\u003e, are sent here automatically.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003e\u003csmall\u003eThe welcome screen has no language toggle. It uses whichever language was last chosen with the \u003ca href=\"#language-switch\"\u003eEN/ع switch\u003c/a\u003e.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "After 5 seconds without a tap or key press, the note \"Yes, you click here\" appears beside the heart, then \"or here\" under the story link.",
        "Opening an old /app/ address lands on the welcome screen."
      ],
      "sources": [
        "src/pages/Splash.tsx",
        "src/App.tsx",
        "src/components/MusicHeart.tsx"
      ]
    },
    {
      "goals": [
        "recover from a broken link",
        "get back from a 404 page",
        "find out why a page is missing"
      ],
      "icon": "circle-help",
      "id": "page-not-found",
      "title": "Page not found",
      "summary": "Any address 7erz doesn't recognise shows a 404 with a button back to the live feed.",
      "parent": "welcome-screen",
      "keywords": [
        "404",
        "not found",
        "broken link",
        "wrong address",
        "Live feed button",
        "missing page"
      ],
      "related": [
        "live-feed"
      ],
      "routes": [
        "/*"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eA short dead end\u003c/h2\u003e\u003cp\u003eIf an address doesn't match any page, 7erz keeps the normal header and menu and shows a minimal message:\u003c/p\u003e\u003cfigure class=\"example\"\u003e\u003cp\u003e\u003cstrong\u003e404\u003c/strong\u003e\u003c/p\u003e\u003cp\u003e[ Live feed ]\u003c/p\u003e\u003cfigcaption\u003eThe whole page body. The button opens the \u003ca href=\"#live-feed\"\u003elive feed\u003c/a\u003e.\u003c/figcaption\u003e\u003c/figure\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eNot every missing thing is a 404\u003c/h3\u003e\u003ctable\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eYou open\u003c/th\u003e\u003cth\u003eYou see\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003e/feeds (a typo)\u003c/td\u003e\u003ctd\u003e404 page\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eA sticker link that no longer exists\u003c/td\u003e\u003ctd\u003e“We couldn't find this sticker.” with \u003cem\u003eMake a new sticker\u003c/em\u003e, on the \u003ca href=\"#creation-page\"\u003ecreation page\u003c/a\u003e\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003ePrint page for someone else's sticker\u003c/td\u003e\u003ctd\u003eThe same “couldn't find” message (see \u003ca href=\"#order-prints\"\u003eOrder printed stickers\u003c/a\u003e)\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eAn old /app/ bookmark\u003c/td\u003e\u003ctd\u003eThe \u003ca href=\"#welcome-screen\"\u003ewelcome screen\u003c/a\u003e\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003c/section\u003e",
      "checks": [
        "Visiting /something-random shows 404 with the normal header and a Live feed button."
      ],
      "sources": [
        "src/pages/NotFound.tsx",
        "src/App.tsx"
      ]
    },
    {
      "goals": [
        "visit the Story of Space shop",
        "browse story postcards",
        "see stories other people shared",
        "start my own story card from the Story page"
      ],
      "icon": "book-open",
      "id": "story-of-space",
      "title": "Story of Space",
      "summary": "Story of Space introduces the shop, shows a carousel of story postcards and links to make your own.",
      "parent": "",
      "keywords": [
        "Story of Space",
        "Shop now",
        "Stories",
        "Upload your story card",
        "story postcards carousel",
        "shop",
        "storyofspace"
      ],
      "related": [
        "make-story-postcard"
      ],
      "routes": [
        "/story"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eA companion shop with stories\u003c/h2\u003e\u003cp\u003eReach this page from \u003cstrong\u003eStory of Space\u003c/strong\u003e in the menu or \u003cem\u003eWhat's your story?\u003c/em\u003e on the \u003ca href=\"#welcome-screen\"\u003ewelcome screen\u003c/a\u003e. It opens with a large hero picture, then a short line: “Search through our curated selection of products to help you create the story of your space.”\u003c/p\u003e\u003c/section\u003e\u003cdiv class=\"grid\"\u003e\u003csection\u003e\u003ch3\u003eShop now\u003c/h3\u003e\u003cp\u003eOpens the Story of Space online shop in a \u003cstrong\u003enew tab\u003c/strong\u003e. It's a separate store, so buying there doesn't use \u003ca href=\"#lollipops\"\u003elollipops\u003c/a\u003e or 7erz orders.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eUpload your story card\u003c/h3\u003e\u003cp\u003eOpens the maker for your own card. See \u003ca href=\"#make-story-postcard\"\u003eMake a story postcard\u003c/a\u003e.\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003csection\u003e\u003ch3\u003eThe Stories carousel\u003c/h3\u003e\u003cp\u003eOne card at a time slides in every \u003cstrong\u003e3 seconds\u003c/strong\u003e on a sage wall, with its title underneath.\u003c/p\u003e\u003col class=\"timeline\"\u003e\u003cli\u003e\u003cstrong\u003eFive printed originals\u003c/strong\u003e, such as \u003cem\u003eThe Italian Home Lamp\u003c/em\u003e, \u003cem\u003eTwenty-Three Lights\u003c/em\u003e and \u003cem\u003eHand-Me-Up\u003c/em\u003e. These are photos and aren't links.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eShared story cards\u003c/strong\u003e that moderators have approved. Each opens its \u003ca href=\"#creation-page\"\u003ecreation page\u003c/a\u003e.\u003c/li\u003e\u003c/ol\u003e\u003cp\u003e\u003csmall\u003eHovering over or focusing on the carousel pauses it.\u003c/small\u003e\u003c/p\u003e\u003c/section\u003e\u003cdetails\u003e\u003csummary\u003eHow does my card end up here?\u003c/summary\u003e\u003cp\u003eOn your card's page press \u003ca href=\"#send-to-live-feed\"\u003eSend to live feed\u003c/a\u003e. The note there says “We check every story card before it joins the stories.” Once it's \u003ca href=\"#approve-submission\"\u003eapproved\u003c/a\u003e, it appears after the five originals.\u003c/p\u003e\u003c/details\u003e",
      "checks": [
        "Shop now opens the external shop in a new tab.",
        "Upload your story card opens the story postcard maker."
      ],
      "sources": [
        "src/pages/Story.tsx",
        "src/components/StoryCarousel.tsx",
        "src/components/Layout.tsx"
      ]
    },
    {
      "goals": [
        "learn what 7erz means",
        "understand the logo",
        "find the 7erz soundtracks",
        "read about the brand"
      ],
      "icon": "book",
      "id": "about",
      "title": "About 7erz",
      "summary": "About 7erz explains the name, the heart-lock-soundwave logo and links to the soundtracks.",
      "parent": "",
      "keywords": [
        "About 7erz",
        "حِرز",
        "meaning",
        "logo",
        "Listen to our soundtracks",
        "safekeeping space",
        "personalize your moments"
      ],
      "related": [
        "live-feed"
      ],
      "routes": [
        "/about"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eحِرز (7erz)\u003c/h2\u003e\u003cblockquote\u003e\u003cp\u003eArabic, noun: a safekeeping space. A place where precious things are kept close and out of harm's way.\u003c/p\u003e\u003c/blockquote\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eReading the logo\u003c/h3\u003e\u003cdl\u003e\u003cdt\u003eThe heart\u003c/dt\u003e\u003cdd\u003eBuilt brick by brick over an architect's sketch, a nod to the founder, an architect by trade.\u003c/dd\u003e\u003cdt\u003eThe lock\u003c/dt\u003e\u003cdd\u003eAt the centre, the safekeeping space where ideas and memories wait.\u003c/dd\u003e\u003cdt\u003eThe key\u003c/dt\u003e\u003cdd\u003eThere isn't one. A soundwave lifts the pins instead, because music unlocks the making.\u003c/dd\u003e\u003c/dl\u003e\u003c/section\u003e\u003caside class=\"callout\"\u003e\u003cp\u003e\u003cstrong\u003e“Personalize your moments.”\u003c/strong\u003e\u003c/p\u003e\u003c/aside\u003e\u003csection\u003e\u003ch3\u003eThen what?\u003c/h3\u003e\u003cp\u003eThe page ends with two short paragraphs about making things to give away, and a \u003cstrong\u003eListen to our soundtracks\u003c/strong\u003e button that opens the music in a new tab. It's the same music as the \u003cem\u003eSoundtrack\u003c/em\u003e link on the \u003ca href=\"#live-feed\"\u003elive feed\u003c/a\u003e.\u003c/p\u003e\u003cp\u003e\u003csmall\u003eThe whole page is translated. Switching with \u003ca href=\"#language-switch\"\u003eEN/ع\u003c/a\u003e refreshes it in Arabic.\u003c/small\u003e\u003c/p\u003e\u003c/section\u003e",
      "checks": [
        "The About page opens with the word حِرز (7erz) and its meaning under the logo.",
        "Listen to our soundtracks opens in a new tab."
      ],
      "sources": [
        "src/pages/About.tsx",
        "src/components/Layout.tsx"
      ]
    },
    {
      "goals": [
        "switch the site to Arabic",
        "change the language to English",
        "make the site right to left",
        "keep my language choice"
      ],
      "icon": "globe",
      "id": "language-switch",
      "title": "Switch between English and Arabic",
      "summary": "The EN/ع toggle in the header switches the whole interface between English and Arabic in place.",
      "parent": "",
      "keywords": [
        "EN",
        "ع",
        "Arabic",
        "English",
        "language",
        "RTL",
        "right to left",
        "translate"
      ],
      "related": [
        "about"
      ],
      "routes": [],
      "content": "\u003csection\u003e\u003ch2\u003eOne tap, same page\u003c/h2\u003e\u003cp\u003eThe pill at the top of every page with the site header has two buttons: \u003cstrong\u003eEN\u003c/strong\u003e and \u003cstrong\u003eع\u003c/strong\u003e. The selected one is shown in black.\u003c/p\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch3\u003eEN\u003c/h3\u003e\u003cul\u003e\u003cli\u003eLeft to right\u003c/li\u003e\u003cli\u003eMenu: Create · Originals · Story of Space · About 7erz\u003c/li\u003e\u003cli\u003eOrder button: \u003cem\u003ePlace order\u003c/em\u003e\u003c/li\u003e\u003cli\u003eCurrency: KD\u003c/li\u003e\u003c/ul\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch3\u003eع\u003c/h3\u003e\u003cul\u003e\u003cli\u003eRight to left, so the whole layout mirrors\u003c/li\u003e\u003cli\u003eMenu: صمّم · أعمال أصلية · Story of Space · عن حِرز\u003c/li\u003e\u003cli\u003eOrder button: \u003cem\u003eإتمام الطلب\u003c/em\u003e\u003c/li\u003e\u003cli\u003eCurrency: د.ك\u003c/li\u003e\u003c/ul\u003e\u003c/div\u003e\u003c/div\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eWhat changes and what stays\u003c/h3\u003e\u003cdl class=\"metrics\"\u003e\u003cdiv\u003e\u003cdt\u003ePage\u003c/dt\u003e\u003cdd\u003eStays put\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eLabels and messages\u003c/dt\u003e\u003cdd\u003eTranslated, with a few exceptions\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eText direction\u003c/dt\u003e\u003cdd\u003eFlips\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eRemembered\u003c/dt\u003e\u003cdd\u003eOn this browser\u003c/dd\u003e\u003c/div\u003e\u003c/dl\u003e\u003cp\u003eYour choice is saved in this browser, so it's still in force next time, including on the \u003ca href=\"#welcome-screen\"\u003ewelcome screen\u003c/a\u003e, which has no toggle of its own. New visitors start in English.\u003c/p\u003e\u003cp\u003e\u003csmall\u003eYour own words aren't translated: sticker captions and story text stay in the language you typed. Drawn sticker captions and story postcard titles and text appear in capitals. The +965 phone field stays left to right in both languages. A few things stay in English when the site is in Arabic: the Story of Space menu label; the style names DQ and Poetic Beast, which have no Arabic version; the cm on Originals print sizes; the W, H, D and cm beside the story postcard size boxes and in the measurements printed on the card; the sample words Happy holidays and Thank you in the drawings on two Create cards; the names screen readers announce for the main menu and the monogram letter buttons; and some error messages sent by the server, such as the daily photo styling limit. Dates on the admin Review and Accounts pages follow the browser's own language, not this toggle.\u003c/small\u003e\u003c/p\u003e\u003c/section\u003e",
      "checks": [
        "Pressing ع on the About page keeps you on the About page, now in Arabic and right to left.",
        "After choosing ع and reloading, the site is still in Arabic."
      ],
      "codeLinks": [
        {
          "rule": "Every page with the site header shows the language toggle.",
          "source": "src/components/Layout.tsx",
          "match": "<LangSwitch />"
        },
        {
          "rule": "The toggle has two buttons, EN and ع.",
          "source": "src/components/Layout.tsx",
          "match": "const opts: [Lang, string][] = [[\"en\", \"EN\"], [\"ar\", \"ع\"]];"
        },
        {
          "rule": "The selected language is shown in black.",
          "source": "src/components/Layout.tsx",
          "match": "layoutId=\"lang-pill\" className=\"absolute inset-0 -z-10 rounded-full bg-black\""
        },
        {
          "rule": "The selected button is announced as pressed.",
          "source": "src/components/Layout.tsx",
          "match": "aria-pressed={lang === l}"
        },
        {
          "rule": "Pressing a button only changes the language, so the page stays put.",
          "source": "src/components/Layout.tsx",
          "match": "onClick={() => setLang(l)}"
        },
        {
          "rule": "The interface updates as soon as a language is chosen.",
          "source": "src/i18n.tsx",
          "match": "setLangState(l);"
        },
        {
          "rule": "Labels and messages come from the chosen language's dictionary.",
          "source": "src/i18n.tsx",
          "match": "t: DICTS[lang]"
        },
        {
          "rule": "Arabic reads right to left and English left to right.",
          "source": "src/i18n.tsx",
          "match": "document.documentElement.dir = lang === \"ar\" ? \"rtl\" : \"ltr\";"
        },
        {
          "rule": "The choice is saved in this browser.",
          "source": "src/i18n.tsx",
          "match": "localStorage.setItem(KEY, l);"
        },
        {
          "rule": "The saved choice is read when the site opens.",
          "source": "src/i18n.tsx",
          "match": "const saved = localStorage.getItem(KEY);"
        },
        {
          "rule": "New visitors start in English.",
          "source": "src/i18n.tsx",
          "match": "return saved === \"ar\" ? \"ar\" : \"en\";"
        },
        {
          "rule": "The menu's Originals label follows the chosen language.",
          "source": "src/components/Layout.tsx",
          "match": "{t.originals}</NavItem>"
        },
        {
          "rule": "The menu includes Story of Space.",
          "source": "src/components/Layout.tsx",
          "match": "<NavItem to=\"/story\">{t.story}</NavItem>"
        },
        {
          "rule": "In English the first menu link is Create.",
          "source": "src/i18n.tsx",
          "match": "create: \"Create\""
        },
        {
          "rule": "In Arabic the first menu link is صمّم.",
          "source": "src/i18n.tsx",
          "match": "create: \"صمّم\""
        },
        {
          "rule": "In English the prints menu link is Originals.",
          "source": "src/i18n.tsx",
          "match": "originals: \"Originals\""
        },
        {
          "rule": "In Arabic the prints menu link is أعمال أصلية.",
          "source": "src/i18n.tsx",
          "match": "originals: \"أعمال أصلية\""
        },
        {
          "rule": "In English the About menu link is About 7erz.",
          "source": "src/i18n.tsx",
          "match": "about: \"About 7erz\""
        },
        {
          "rule": "In Arabic the About menu link is عن حِرز.",
          "source": "src/i18n.tsx",
          "match": "about: \"عن حِرز\""
        },
        {
          "rule": "In English the order button says Place order.",
          "source": "src/i18n.tsx",
          "match": "checkout: \"Place order\""
        },
        {
          "rule": "In Arabic the order button says إتمام الطلب.",
          "source": "src/i18n.tsx",
          "match": "checkout: \"إتمام الطلب\""
        },
        {
          "rule": "In English the currency is KD.",
          "source": "src/i18n.tsx",
          "match": "kd: \"KD\""
        },
        {
          "rule": "In Arabic the currency is د.ك.",
          "source": "src/i18n.tsx",
          "match": "kd: \"د.ك\""
        },
        {
          "rule": "The welcome screen sits outside the site header, so it has no toggle.",
          "source": "src/App.tsx",
          "match": "<Route index element={<Splash />} />"
        },
        {
          "rule": "Drawn sticker captions use the typed words, in capitals.",
          "source": "src/components/StickerArt.tsx",
          "match": "const caption = captioned ? \"\" : text?.trim().toUpperCase() ?? \"\";"
        },
        {
          "rule": "Story postcard titles and text appear in capitals.",
          "source": "src/components/StoryCard.tsx",
          "match": "textTransform: \"uppercase\","
        },
        {
          "rule": "The +965 phone field on the sticker print page stays left to right.",
          "source": "src/pages/Print.tsx",
          "match": "<div dir=\"ltr\" className=\"flex h-[50px]"
        },
        {
          "rule": "The +965 phone field on an Originals print stays left to right.",
          "source": "src/pages/Originals.tsx",
          "match": "<div dir=\"ltr\" className=\"flex h-[50px]"
        },
        {
          "rule": "Originals print sizes show cm in both languages.",
          "source": "src/pages/Originals.tsx",
          "match": "{PRINT_SIZE_CM[s]} cm</span>"
        },
        {
          "rule": "Captions drawn into finished stickers use the typed words, in capitals.",
          "source": "src/lib/finishSticker.ts",
          "match": "const caption = text.trim().toUpperCase();"
        },
        {
          "rule": "The story postcard size boxes are marked W, H and D in both languages.",
          "source": "src/pages/StoryMaker.tsx",
          "match": "{k.toUpperCase()} ="
        },
        {
          "rule": "The story postcard size boxes show cm in both languages.",
          "source": "src/pages/StoryMaker.tsx",
          "match": "text-slate\">cm</span>"
        },
        {
          "rule": "A message sent by the server is shown as written, without translation.",
          "source": "src/lib/errors.ts",
          "match": "if (err instanceof ConvexError && typeof err.data === \"string\") return err.data;"
        },
        {
          "rule": "The daily photo styling limit message is written in English only.",
          "source": "convex/styles.ts",
          "match": "You've styled a lot of photos today. Please try again tomorrow."
        },
        {
          "rule": "The style picker offers only styles with example images, plus No style.",
          "source": "src/lib/styles.ts",
          "match": "export const PICKABLE_VIBES: readonly number[] = [...FREE, NO_STYLE_VIBE, ...LOCKED];"
        },
        {
          "rule": "DQ and Poetic Beast have example images, so they are offered. Sprinkles has none, so it is not.",
          "source": "src/lib/styledVibes.generated.ts",
          "match": "export const STYLED_VIBES: readonly string[] = [\"boom-boom\",\"crayon-breakfast\",\"dq\",\"miss-compass\",\"poetic-beast\",\"snip\",\"two-ink-tuesday\"];"
        },
        {
          "rule": "Measurements on a story postcard are written with cm and W, H or D in both languages.",
          "source": "src/pages/StoryMaker.tsx",
          "match": ".map(([n, unit]) => `${n}cm ${unit}`)"
        },
        {
          "rule": "The digital greeting card drawing on Create says Happy holidays in both languages.",
          "source": "src/components/TemplateSketch.tsx",
          "match": "<tspan x=\"80\">Happy</tspan>"
        },
        {
          "rule": "The thank you card drawing on Create says Thank you in both languages.",
          "source": "src/components/TemplateSketch.tsx",
          "match": "style={script}>Thank you</text>"
        },
        {
          "rule": "Screen readers announce the main menu as Main in both languages.",
          "source": "src/components/Layout.tsx",
          "match": "<nav aria-label=\"Main\""
        },
        {
          "rule": "Screen readers announce the monogram letter buttons by the same letter names in both languages.",
          "source": "src/pages/MonogramMaker.tsx",
          "match": "aria-label={l.name}"
        },
        {
          "rule": "Dates on the Review page follow the browser's language.",
          "source": "src/pages/Review.tsx",
          "match": "new Date(item._creationTime).toLocaleString()"
        },
        {
          "rule": "Dates on the Accounts page follow the browser's language.",
          "source": "src/pages/Accounts.tsx",
          "match": "new Date(a.joinedAt).toLocaleString()"
        },
        {
          "rule": "A style with no Arabic name keeps its English name.",
          "source": "convex/catalog.ts",
          "match": "return lang === \"ar\" && \"ar\" in vibe ? vibe.ar : vibe.name;"
        }
      ],
      "evidence": [
        "Observed in code: the rules in codeLinks were traced to the listed source files. Each match is one line of text found once in its file.",
        "Reconciled by reading source on 2026-12-26: added code links for the welcome screen, captions, story postcards, the +965 phone field, print sizes and style names. The labels that stay in English are recorded as current behavior, not as a confirmed design decision.",
        "Rechecked by reading source on 2026-12-26: added the Story of Space label, story postcard size boxes and server error messages to what stays in English, and linked captions drawn into finished stickers. These are recorded as current behavior, not as a confirmed design decision.",
        "Reconciled by reading source on 2026-12-26: replaced Sprinkles, which the style picker does not offer, with DQ. Added printed story postcard measurements, sample words in Create card drawings, screen reader names and admin page dates. These are recorded as current behavior, not as a confirmed design decision.",
        "Not run: switching language, reloading and the right-to-left layout were read in source only."
      ],
      "sources": [
        "src/lib/styles.ts",
        "src/lib/styledVibes.generated.ts",
        "src/components/TemplateSketch.tsx",
        "src/pages/MonogramMaker.tsx",
        "src/pages/Review.tsx",
        "src/pages/Accounts.tsx",
        "src/lib/finishSticker.ts",
        "src/pages/StoryMaker.tsx",
        "src/lib/errors.ts",
        "convex/styles.ts",
        "src/components/Layout.tsx",
        "src/i18n.tsx",
        "src/App.tsx",
        "src/components/StickerArt.tsx",
        "src/components/StoryCard.tsx",
        "src/pages/Print.tsx",
        "src/pages/Originals.tsx",
        "convex/catalog.ts"
      ]
    },
    {
      "goals": [
        "browse templates",
        "pick what to make",
        "see template prices",
        "open a template",
        "compare template costs"
      ],
      "icon": "layout-grid",
      "id": "templates",
      "title": "Templates",
      "summary": "The Create page lists every template as a card with its example, description and unlock price.",
      "parent": "",
      "keywords": [
        "Create",
        "templates",
        "template cards",
        "Free",
        "Sticker",
        "Postcard",
        "Story postcard",
        "Digital greeting cards",
        "Wrapping paper",
        "Pins",
        "Envelopes",
        "what to make"
      ],
      "related": [
        "add-template-photos",
        "lollipops"
      ],
      "routes": [
        "/upload"
      ],
      "content": "\u003csection class=\"callout\"\u003e\u003cp\u003e\u003cstrong\u003eCreate\u003c/strong\u003e is where every 7erz piece starts. The header link opens a grid of template cards under the line \u003cem\u003ePick what to make, then upload your photo or sketch.\u003c/em\u003e Tapping a card opens that template's own page.\u003c/p\u003e\u003c/section\u003e\u003ch2\u003eWhat each card shows\u003c/h2\u003e\u003cdl class=\"metrics\"\u003e\u003cdiv\u003e\u003cdt\u003eExample\u003c/dt\u003e\u003cdd\u003eA finished sample or sketch\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eName and size\u003c/dt\u003e\u003cdd\u003ee.g. Postcard: A5 or 13 × 18 cm\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eCorner price\u003c/dt\u003e\u003cdd\u003eFree, or lollipops to unlock\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eGreyed note\u003c/dt\u003e\u003cdd\u003eSign up to use / Not enough lollipops\u003c/dd\u003e\u003c/div\u003e\u003c/dl\u003e\u003cp\u003eThe corner price is the cheapest type inside the template. It stays visible after the template is unlocked, so it is a price tag and not a status. A card turns grey when you can't use it yet. That case is covered in \u003ca href=\"#template-access\"\u003eOpen a template when signed out or low on lollipops\u003c/a\u003e.\u003c/p\u003e\u003ch2\u003eThe 15 templates\u003c/h2\u003e\u003ctable\u003e\u003ccaption\u003eUnlock price per template (one-time, in lollipops)\u003c/caption\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eTemplate\u003c/th\u003e\u003cth\u003eSizes\u003c/th\u003e\u003cth\u003ePrice\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eSticker\u003c/td\u003e\u003ctd\u003eRound, digital\u003c/td\u003e\u003ctd\u003eFree\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eDigital greeting cards\u003c/td\u003e\u003ctd\u003eDigital only\u003c/td\u003e\u003ctd\u003e5\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003ePostcard\u003c/td\u003e\u003ctd\u003eA5 · 13 × 18 cm\u003c/td\u003e\u003ctd\u003e5\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eStory postcard\u003c/td\u003e\u003ctd\u003e21 × 12.8 cm, punched\u003c/td\u003e\u003ctd\u003e5\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eThank you card\u003c/td\u003e\u003ctd\u003eA6\u003c/td\u003e\u003ctd\u003e1\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eParty invitation\u003c/td\u003e\u003ctd\u003e13 × 18 cm\u003c/td\u003e\u003ctd\u003e5\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eWedding\u003c/td\u003e\u003ctd\u003e13 × 18 cm\u003c/td\u003e\u003ctd\u003e10\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eNew born\u003c/td\u003e\u003ctd\u003e13 × 18 cm\u003c/td\u003e\u003ctd\u003e8\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eGift bags · Gift boxes\u003c/td\u003e\u003ctd\u003e20 × 20 cm\u003c/td\u003e\u003ctd\u003e15 each\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eMonogram\u003c/td\u003e\u003ctd\u003e10 × 10 cm\u003c/td\u003e\u003ctd\u003e10\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eBusiness card\u003c/td\u003e\u003ctd\u003e8.5 × 5.5 cm\u003c/td\u003e\u003ctd\u003e10\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eEnvelopes\u003c/td\u003e\u003ctd\u003eC6 · A7\u003c/td\u003e\u003ctd\u003e15\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003ePins\u003c/td\u003e\u003ctd\u003e3 cm enamel heart\u003c/td\u003e\u003ctd\u003e20\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eWrapping paper\u003c/td\u003e\u003ctd\u003eA2\u003c/td\u003e\u003ctd\u003e15\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003ch2\u003eWhere each card leads\u003c/h2\u003e\u003cdiv class=\"tabs\"\u003e\u003cdetails\u003e\u003csummary\u003eMost templates\u003c/summary\u003e\u003cp\u003eA photo page: add up to 4 pictures and the backstory, then continue to the details step. See \u003ca href=\"#add-template-photos\"\u003eAdd pictures and a story to a template\u003c/a\u003e.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eSticker\u003c/summary\u003e\u003cp\u003eThe same photo page, with \u003cb\u003ePick a style:\u003c/b\u003e above the upload so you choose the look first. It ends with \u003ca href=\"#generate-sticker\"\u003eGenerate my sticker\u003c/a\u003e.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003ePostcard\u003c/summary\u003e\u003cp\u003eStarts with \u003cb\u003eStart from a design\u003c/b\u003e (Poster, Artistic, Corporate, With love). Below that is \u003cb\u003eOr start from your own photo\u003c/b\u003e. See \u003ca href=\"#edit-postcard-design\"\u003ePersonalize a postcard design\u003c/a\u003e.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eStory postcard\u003c/summary\u003e\u003cp\u003eA single page that does everything: \u003ca href=\"#make-story-postcard\"\u003eMake a story postcard\u003c/a\u003e.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eDigital greeting cards\u003c/summary\u003e\u003cp\u003eA design-and-font maker with no photo upload: \u003ca href=\"#make-greeting-card\"\u003eMake a digital greeting card\u003c/a\u003e.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003caside\u003e\u003csmall\u003eYou need an account to make anything, even the free sticker. Old links like \u003ci\u003e/upload?make=pc-story\u003c/i\u003e still go straight to that template's page.\u003c/small\u003e\u003c/aside\u003e",
      "checks": [
        "Open Create and confirm the Sticker card shows Free and the Pins card shows 20 lollipops.",
        "Tap the Postcard card and confirm Start from a design appears above Or start from your own photo."
      ],
      "sources": [
        "src/pages/Upload.tsx",
        "src/components/Layout.tsx",
        "src/components/TemplateSketch.tsx"
      ]
    },
    {
      "goals": [
        "open a greyed template",
        "sign up to use a template",
        "get past not enough lollipops",
        "return to a template after sign-up"
      ],
      "icon": "lock",
      "id": "template-access",
      "title": "Open a template when signed out or low on lollipops",
      "summary": "Greyed template cards open a sign-up prompt when you're signed out, or the lollipop dialog when your balance is too low.",
      "parent": "templates",
      "keywords": [
        "Sign up to use",
        "Not enough lollipops",
        "greyed out",
        "locked card",
        "Sign up to make your postcard",
        "Sign up with email",
        "Get lollipops",
        "can't open template"
      ],
      "related": [
        "log-in",
        "lollipops"
      ],
      "routes": [
        "/upload"
      ],
      "content": "\u003cp\u003eA grey card on Create doesn't mean the template is broken. It means 7erz needs something from you before the template page can open. What happens when you tap it depends on whether you're signed in.\u003c/p\u003e\u003cdiv class=\"compare\"\u003e\u003csection\u003e\u003ch3\u003eSigned out\u003c/h3\u003e\u003cp\u003eEvery card except Sticker is grey with the note \u003cb\u003eSign up to use\u003c/b\u003e. Tapping \u003cem\u003eany\u003c/em\u003e card, including Sticker, opens a prompt such as \u003cb\u003eSign up to make your postcard\u003c/b\u003e.\u003c/p\u003e\u003cul\u003e\u003cli\u003eContinue with Google\u003c/li\u003e\u003cli\u003e\u003cb\u003eSign up with email\u003c/b\u003e\u003c/li\u003e\u003cli\u003e\u003cb\u003eAlready have an account?\u003c/b\u003e Log in\u003c/li\u003e\u003c/ul\u003e\u003cp\u003eThe prompt says a new account starts with \u003cstrong\u003e11 lollipops\u003c/strong\u003e.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eSigned in, low balance\u003c/h3\u003e\u003cp\u003eA card turns grey with a lollipop icon and \u003cb\u003eNot enough lollipops\u003c/b\u003e when your balance is below its cheapest type and you haven't unlocked it before.\u003c/p\u003e\u003cp\u003eTapping it opens the \u003cb\u003eGet lollipops\u003c/b\u003e dialog instead of the template page.\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003ch2\u003eWhat happens after you sign up\u003c/h2\u003e\u003col class=\"flow\"\u003e\u003cli\u003eTap \u003cb\u003ePostcard\u003c/b\u003e while signed out\u003c/li\u003e\u003cli\u003eSign up with email or Google\u003c/li\u003e\u003cli\u003eYou return to the Postcard template page, not the Create grid\u003c/li\u003e\u003c/ol\u003e\u003ch2\u003eExample balances\u003c/h2\u003e\u003ctable\u003e\u003ccaption\u003eFictional account with 4 lollipops and nothing unlocked\u003c/caption\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eCard\u003c/th\u003e\u003cth\u003eCheapest price\u003c/th\u003e\u003cth\u003eState\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eSticker\u003c/td\u003e\u003ctd\u003eFree\u003c/td\u003e\u003ctd\u003eOpens\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eThank you card\u003c/td\u003e\u003ctd\u003e1\u003c/td\u003e\u003ctd\u003eOpens\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003ePostcard\u003c/td\u003e\u003ctd\u003e5\u003c/td\u003e\u003ctd\u003eGrey, opens Get lollipops\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003ePins\u003c/td\u003e\u003ctd\u003e20\u003c/td\u003e\u003ctd\u003eGrey, opens Get lollipops\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003cdetails\u003e\u003csummary\u003eOpening a template link directly\u003c/summary\u003e\u003cp\u003eSigned out: the template page loads behind the sign-up prompt, and its upload box won't open. Closing the prompt takes you back to Create.\u003c/p\u003e\u003cp\u003eSigned in without enough lollipops: you're sent back to Create with the Get lollipops dialog open.\u003c/p\u003e\u003c/details\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eA card that opens isn't necessarily unlocked yet. Lollipops are spent later, on the details step. See \u003ca href=\"#unlock-template\"\u003eUnlock a locked template\u003c/a\u003e. Related: \u003ca href=\"#log-in\"\u003eLog in or sign up\u003c/a\u003e, \u003ca href=\"#google-sign-in\"\u003eContinue with Google\u003c/a\u003e, \u003ca href=\"#lollipops\"\u003eBuy lollipops\u003c/a\u003e.\u003c/p\u003e\u003c/aside\u003e",
      "checks": [
        "While signed out, tap the Sticker card and confirm a Sign up to make your sticker prompt appears instead of the upload page.",
        "With fewer than 5 lollipops and nothing unlocked, tap Postcard and confirm the Get lollipops dialog opens."
      ],
      "sources": [
        "src/pages/Upload.tsx",
        "src/components/SignUpPrompt.tsx"
      ]
    },
    {
      "goals": [
        "upload a photo to a template",
        "add several pictures",
        "remove a picture",
        "write the backstory",
        "continue to details"
      ],
      "icon": "upload",
      "id": "add-template-photos",
      "title": "Add pictures and a story to a template",
      "summary": "On a template's page you add up to four pictures and the backstory, then press Continue to go to the details step.",
      "parent": "",
      "keywords": [
        "Upload your photo",
        "Drag photos here, or click to browse",
        "Add another picture",
        "What's the backstory here?",
        "Continue",
        "remove picture",
        "combine pictures",
        "HEIC"
      ],
      "related": [
        "generate-sticker",
        "templates"
      ],
      "routes": [
        "/upload/:template"
      ],
      "content": "\u003cp\u003eEvery template except Story postcard and Digital greeting cards uses this page. Nothing is made or charged here. Your pictures stay in the browser until you press the generate button on the details step.\u003c/p\u003e\u003col class=\"steps\"\u003e\u003cli\u003e\u003cstrong\u003eDrop or pick pictures.\u003c/strong\u003e Drag them onto \u003cb\u003eDrag photos here, or click to browse\u003c/b\u003e, or click to choose files. You can select several at once.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eAdjust the set.\u003c/strong\u003e Use the × on a thumbnail to remove it, or use the \u003cb\u003eAdd another picture\u003c/b\u003e tile, which shows how many more you can add.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eTell the story.\u003c/strong\u003e Under \u003cb\u003eWhat's the backstory here?\u003c/b\u003e, describe what you're making in up to 500 characters.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003ePress Continue.\u003c/strong\u003e It appears once you have at least one picture and opens the details step.\u003c/li\u003e\u003c/ol\u003e\u003cdl class=\"metrics\"\u003e\u003cdiv\u003e\u003cdt\u003ePictures\u003c/dt\u003e\u003cdd\u003e1 to 4\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eFormats\u003c/dt\u003e\u003cdd\u003eJPG, PNG, HEIC, WebP\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eSize limit\u003c/dt\u003e\u003cdd\u003e10 MB each\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eBackstory\u003c/dt\u003e\u003cdd\u003e500 characters\u003c/dd\u003e\u003c/div\u003e\u003c/dl\u003e\u003ch2\u003eOne picture vs several\u003c/h2\u003e\u003cdiv class=\"compare\"\u003e\u003csection\u003e\u003ch3\u003e1 picture\u003c/h3\u003e\u003cp\u003eIt's shown large. Hint: \u003cem\u003eAdd up to 4 pictures and we'll combine them into one.\u003c/em\u003e\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003e3 pictures\u003c/h3\u003e\u003cp\u003eThey're shown as a grid. Note: \u003cem\u003eWe'll combine these 3 pictures into one.\u003c/em\u003e The first picture is the main one. The AI merges the others into it when the piece is made.\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003ch2\u003eWhen a file is turned away\u003c/h2\u003e\u003ctable\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eYou add\u003c/th\u003e\u003cth\u003eMessage\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eA 14 MB photo or a PDF\u003c/td\u003e\u003ctd\u003ePlease choose a JPG, PNG or HEIC photo under 10 MB.\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003e6 photos at once\u003c/td\u003e\u003ctd\u003eThe first 4 are kept, then: You can use up to 4 pictures.\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003cdiv class=\"example\"\u003e\u003cp\u003e\u003csmall\u003eFictional backstory\u003c/small\u003e\u003c/p\u003e\u003cblockquote\u003eMy grandmother's balcony in Zamalek, where we drank tea every Friday.\u003c/blockquote\u003e\u003cp\u003eOn the details step this text pre-fills \u003cb\u003eAdditional information\u003c/b\u003e.\u003c/p\u003e\u003c/div\u003e\u003caside\u003e\u003cp\u003eThe Sticker page asks you to \u003cb\u003ePick a style:\u003c/b\u003e first. The Postcard page offers ready-made designs above the upload. If you previously filled in a design, this page starts empty. Next: \u003ca href=\"#choose-product-type\"\u003eChoose what you're making\u003c/a\u003e and \u003ca href=\"#generate-sticker\"\u003eGenerate my sticker\u003c/a\u003e.\u003c/p\u003e\u003c/aside\u003e",
      "checks": [
        "On a template page, add one picture and confirm Continue appears, then remove it with × and confirm Continue disappears.",
        "Select five images at once and confirm only four thumbnails appear with the You can use up to 4 pictures message."
      ],
      "sources": [
        "src/pages/Upload.tsx",
        "src/lib/draft.tsx"
      ]
    },
    {
      "goals": [
        "personalize a postcard design",
        "replace the design's picture",
        "add my logo",
        "change the postcard words",
        "continue with a design"
      ],
      "icon": "pen-tool",
      "id": "edit-postcard-design",
      "title": "Personalize a postcard design",
      "summary": "A ready-made postcard design lets you swap in your own picture, logo and words, then continue to the details step.",
      "parent": "",
      "keywords": [
        "Start from a design",
        "Poster",
        "Artistic",
        "Corporate",
        "With love",
        "Choose picture",
        "Choose logo",
        "Or type your name",
        "To continue, fill in",
        "postcard template"
      ],
      "related": [
        "generate-sticker",
        "choose-product-type"
      ],
      "routes": [
        "/upload/postcard/:design"
      ],
      "content": "\u003cp\u003eOn the Postcard template page, \u003cb\u003eStart from a design\u003c/b\u003e shows four finished postcards. Pick one to open its editor. The live preview is on one side and a field for each changeable spot is on the other.\u003c/p\u003e\u003ch2\u003eThe spots in each design\u003c/h2\u003e\u003cdiv class=\"tabs\"\u003e\u003cdetails\u003e\u003csummary\u003ePoster\u003c/summary\u003e\u003cul\u003e\u003cli\u003e\u003cb\u003eYour poster\u003c/b\u003e (picture, required)\u003c/li\u003e\u003cli\u003e\u003cb\u003eText in the middle\u003c/b\u003e: starts as “ALL ABOUT إحنا”, up to 40 characters on 2 lines\u003c/li\u003e\u003c/ul\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eArtistic\u003c/summary\u003e\u003cul\u003e\u003cli\u003e\u003cb\u003ePicture in the circle\u003c/b\u003e (required)\u003c/li\u003e\u003cli\u003e\u003cb\u003eTop title (right)\u003c/b\u003e and \u003cb\u003eTop title (left)\u003c/b\u003e: 24 characters each\u003c/li\u003e\u003cli\u003e\u003cb\u003eCaption at the bottom\u003c/b\u003e: 48 characters, all capitals\u003c/li\u003e\u003c/ul\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eCorporate\u003c/summary\u003e\u003cul\u003e\u003cli\u003e\u003cb\u003eYour photo\u003c/b\u003e (required)\u003c/li\u003e\u003cli\u003e\u003cb\u003eYour logo or name\u003c/b\u003e (required): \u003cb\u003eChoose logo\u003c/b\u003e, or \u003cb\u003eOr type your name\u003c/b\u003e (24 characters)\u003c/li\u003e\u003cli\u003e\u003cb\u003eEmail or website\u003c/b\u003e (required)\u003c/li\u003e\u003c/ul\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eWith love\u003c/summary\u003e\u003cul\u003e\u003cli\u003e\u003cb\u003eA drawing instead of the heart\u003c/b\u003e (optional; white areas blend into the paper)\u003c/li\u003e\u003cli\u003e\u003cb\u003eYour note\u003c/b\u003e (required, 2 lines, 40 characters)\u003c/li\u003e\u003c/ul\u003e\u003c/details\u003e\u003c/div\u003e\u003ch2\u003eRequired vs optional spots\u003c/h2\u003e\u003cdiv class=\"compare\"\u003e\u003csection\u003e\u003ch3\u003eOptional spot\u003c/h3\u003e\u003cp\u003eThe field starts with the design's own words. If you leave it as is, the design keeps its original artwork.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eRequired spot\u003c/h3\u003e\u003cp\u003eIt holds someone else's photo, brand or name, so the field starts empty with that text as a hint. You must replace it.\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003eCorporate, nothing filled\u003c/summary\u003e\u003cp\u003e\u003cb\u003eContinue\u003c/b\u003e is disabled. Below the fields: \u003cem\u003eTo continue, fill in: Your photo · Your logo or name · Email or website.\u003c/em\u003e\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003ePhoto and fictional logo added\u003c/summary\u003e\u003cp\u003eThe preview updates right away. The message now lists only \u003cem\u003eEmail or website\u003c/em\u003e.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eAll filled\u003c/summary\u003e\u003cp\u003e\u003cb\u003eContinue\u003c/b\u003e renders a full-size file (2480 px on the long side) and opens the details step.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003cul\u003e\u003cli\u003e\u003cb\u003eUse the design's\u003c/b\u003e, shown next to a chosen file, removes your picture or logo and restores the original.\u003c/li\u003e\u003cli\u003eYour entries are kept while the site stays open, so going back doesn't wipe them.\u003c/li\u003e\u003cli\u003eYour words appear exactly as you type them. On the details step there's no extra text field for designs, and the dropdown only lists the A5 and 13 × 18 cm postcards.\u003c/li\u003e\u003c/ul\u003e\u003cp\u003ePictures can also be redrawn in the design's style: \u003ca href=\"#restyle-design-pictures\"\u003eRestyle your pictures to match the design\u003c/a\u003e. Next: \u003ca href=\"#choose-product-type\"\u003eChoose what you're making\u003c/a\u003e.\u003c/p\u003e",
      "checks": [
        "Open the Corporate design and confirm Continue stays disabled with a To continue, fill in list until all three spots are filled.",
        "Choose a picture in a spot, press Use the design's, and confirm the preview shows the original artwork again."
      ],
      "sources": [
        "src/pages/DesignEditor.tsx"
      ]
    },
    {
      "goals": [
        "redraw my picture in the design's style",
        "turn off AI restyling",
        "try another AI version",
        "keep my photo as it is",
        "restore the design's picture"
      ],
      "icon": "palette",
      "id": "restyle-design-pictures",
      "title": "Restyle your pictures to match the design",
      "summary": "In the postcard design editor, each picture you add can be redrawn with AI in the design's style, regenerated or switched off.",
      "parent": "edit-postcard-design",
      "keywords": [
        "Draw it in this design's style with AI",
        "Try another version",
        "Use the design's",
        "AI style",
        "restyle",
        "Drawing your picture in this style",
        "regenerate",
        "original photo"
      ],
      "related": [
        "edit-postcard-design"
      ],
      "routes": [
        "/upload/postcard/:design"
      ],
      "content": "\u003cp\u003eAfter you choose a picture for a photo spot in Poster, Artistic, Corporate or With love, a checkbox appears under it: \u003cb\u003eDraw it in this design's style with AI\u003c/b\u003e. It starts \u003cstrong\u003eon\u003c/strong\u003e. Logos and words are never redrawn.\u003c/p\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003e1. Picture chosen\u003c/summary\u003e\u003cp\u003eThe checkbox is ticked, and the preview is covered by \u003cem\u003eDrawing your picture in this style... up to a minute\u003c/em\u003e. During this time \u003cb\u003eContinue\u003c/b\u003e and the checkbox are disabled.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003e2. Styled version ready\u003c/summary\u003e\u003cp\u003eThe preview shows your picture redrawn to match the design. \u003cb\u003eTry another version\u003c/b\u003e appears next to the checkbox.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003e3. Try another version\u003c/summary\u003e\u003cp\u003eThe current result is discarded and a new one is drawn, with the same wait as before.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003e4. Box unticked\u003c/summary\u003e\u003cp\u003eYour photo is used exactly as it is. Ticking the box again brings back the styled version you had without drawing a new one.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003ch2\u003eThree controls, three outcomes\u003c/h2\u003e\u003ctable\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eControl\u003c/th\u003e\u003cth\u003eWhat you get\u003c/th\u003e\u003cth\u003eWhat stays\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eUntick the AI box\u003c/td\u003e\u003ctd\u003eYour original photo in the spot\u003c/td\u003e\u003ctd\u003eThe styled result, ready if you tick it again\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eTry another version\u003c/td\u003e\u003ctd\u003eA fresh styled result\u003c/td\u003e\u003ctd\u003eYour photo and AI setting\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eUse the design's\u003c/td\u003e\u003ctd\u003eThe design's own artwork\u003c/td\u003e\u003ctd\u003eNothing from your picture\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003caside class=\"callout\"\u003e\u003cp\u003e\u003cstrong\u003eIf styling fails\u003c/strong\u003e, you'll see \u003cem\u003eWe couldn't draw your picture in this style, so it's shown as it is.\u003c/em\u003e The box is unticked for you. Choosing a different picture turns AI back on for that spot.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003eFor the rest of the editor, see \u003ca href=\"#edit-postcard-design\"\u003ePersonalize a postcard design\u003c/a\u003e.\u003c/p\u003e",
      "checks": [
        "Choose a picture in the Artistic design's circle spot and confirm the Draw it in this design's style with AI box appears ticked with a styling message over the preview.",
        "After a styled result appears, untick the box and confirm the preview switches to the unchanged photo."
      ],
      "sources": [
        "src/pages/DesignEditor.tsx"
      ]
    },
    {
      "goals": [
        "make a story postcard",
        "choose vertical or horizontal layout",
        "turn my photo into a sketch",
        "add dimensions",
        "leave out dimensions",
        "upload a story card"
      ],
      "icon": "notebook-pen",
      "id": "make-story-postcard",
      "title": "Make a story postcard",
      "summary": "The story postcard maker turns your photo into a sketch and adds your title, story and optional dimensions before you upload it.",
      "parent": "",
      "keywords": [
        "Story postcard",
        "Upload your story card",
        "Layout",
        "Vertical",
        "Horizontal",
        "Add your photo",
        "Don't include dimensions",
        "Measurements",
        "sketch",
        "Title",
        "The story"
      ],
      "related": [
        "save-story-postcard",
        "story-of-space"
      ],
      "routes": [
        "/upload/story"
      ],
      "content": "\u003cp\u003eA story postcard tells the story of a special piece: who made it or gave it, and why it matters. Unlike other templates, everything happens on a single page and there's no details step. The card is 21 × 12.8 cm and punched on one edge.\u003c/p\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eThe template costs \u003cstrong\u003e5 lollipops\u003c/strong\u003e, paid once at the top of the page with \u003cb\u003eUnlock for 5\u003c/b\u003e. Until then the steps are faded and can't be used. Uploading cards after that is free. See \u003ca href=\"#unlock-template\"\u003eUnlock a locked template\u003c/a\u003e.\u003c/p\u003e\u003c/aside\u003e\u003col class=\"steps\"\u003e\u003cli\u003e\u003cstrong\u003eLayout.\u003c/strong\u003e \u003cb\u003eVertical\u003c/b\u003e puts your picture beside the story. \u003cb\u003eHorizontal\u003c/b\u003e puts it above the story.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eAdd your photo.\u003c/strong\u003e It's turned into a pencil sketch on your device, with no AI involved. While that runs you'll see \u003cem\u003eSketching your photo...\u003c/em\u003e. The preview then shows the whole card.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eTitle and The story.\u003c/strong\u003e Up to 80 and 600 characters. Leave a blank line between paragraphs.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eMeasurements.\u003c/strong\u003e Enter W, H and D in cm, or tick \u003cb\u003eDon't include dimensions\u003c/b\u003e.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eUpload your story card.\u003c/strong\u003e\u003c/li\u003e\u003c/ol\u003e\u003ch2\u003eDoes my photo fit?\u003c/h2\u003e\u003cdiv class=\"compare\"\u003e\u003csection\u003e\u003ch3\u003eVertical card\u003c/h3\u003e\u003cp\u003eAccepts vertical or square photos. A wide landscape shot is refused with a message to choose another photo or switch to the horizontal card.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eHorizontal card\u003c/h3\u003e\u003cp\u003eAccepts horizontal or square photos. A tall portrait is refused in the same way.\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003cp\u003e\u003csmall\u003eIf you switch layout after adding a photo that doesn't fit the new shape, the photo is removed and the reason is shown.\u003c/small\u003e\u003c/p\u003e\u003ch2\u003eHow measurements print\u003c/h2\u003e\u003cdiv class=\"example\"\u003e\u003ctable\u003e\u003ccaption\u003eFictional chair\u003c/caption\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eYou type\u003c/th\u003e\u003cth\u003eOn the card\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eW 30 · H 30 · D 1.5\u003c/td\u003e\u003ctd\u003e30cm W. | 30cm H. | 1.5cm D\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eW 17 · H 17 · D empty\u003c/td\u003e\u003ctd\u003e17cm W. | 17cm H\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eDon't include dimensions ticked\u003c/td\u003e\u003ctd\u003eNo measurement line\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003c/div\u003e\u003ch2\u003eAfter you upload\u003c/h2\u003e\u003col class=\"flow\"\u003e\u003cli\u003eToast: \u003cem\u003eSent for review! Once we approve it, it joins the stories.\u003c/em\u003e\u003c/li\u003e\u003cli\u003e\u003ca href=\"#creation-page\"\u003eYour creation page\u003c/a\u003e opens\u003c/li\u003e\u003cli\u003eOnce approved, it appears in \u003ca href=\"#story-of-space\"\u003eStory of Space\u003c/a\u003e\u003c/li\u003e\u003c/ol\u003e\u003cp\u003ePressing upload with no photo shows \u003cem\u003eAdd your photo first.\u003c/em\u003e To keep a copy, see \u003ca href=\"#save-story-postcard\"\u003eSave a story postcard to your phone\u003c/a\u003e.\u003c/p\u003e",
      "checks": [
        "With the Vertical layout picked, add a wide landscape photo and confirm the doesn't fit the vertical card message appears.",
        "Tick Don't include dimensions and confirm the W, H and D fields become disabled and the preview has no measurement line."
      ],
      "sources": [
        "src/pages/StoryMaker.tsx",
        "src/components/StoryCard.tsx"
      ]
    },
    {
      "goals": [
        "make a digital greeting card",
        "choose a card design",
        "pick an Eid or Ramadan greeting",
        "add a name to the card",
        "choose a font"
      ],
      "icon": "mail",
      "id": "make-greeting-card",
      "title": "Make a digital greeting card",
      "summary": "The digital greeting maker combines a design, a greeting or none, a name and an Arabic font, and previews the card before making it.",
      "parent": "",
      "keywords": [
        "Digital greeting cards",
        "Pick a design",
        "Pick the greeting",
        "None",
        "Your name",
        "Pick the font",
        "Make my card",
        "Eid card",
        "Ramadan card",
        "Arabic calligraphy"
      ],
      "related": [
        "send-greeting-card"
      ],
      "routes": [
        "/upload/greeting"
      ],
      "content": "\u003cp\u003eDigital greeting cards are for the holidays. They're never printed. There's no photo upload: you build the card from ready-made parts, and the preview shows exactly what will be saved.\u003c/p\u003e\u003cdiv class=\"grid\"\u003e\u003csection\u003e\u003ch3\u003e1. Pick a design\u003c/h3\u003e\u003cp\u003eA grid of card artworks. The first one is selected to begin with.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003e2. Pick the greeting\u003c/h3\u003e\u003cp\u003e\u003cspan\u003eعيدكم مبارك\u003c/span\u003e (Eidkum Mubarak), \u003cspan\u003eمبارك عليكم الشهر\u003c/span\u003e (Mubarak alaykum il shahar), or \u003cb\u003eNone\u003c/b\u003e for the name only.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003e3. Your name\u003c/h3\u003e\u003cp\u003eUp to 40 characters. This is the name written on the card.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003e4. Pick the font\u003c/h3\u003e\u003cp\u003eFour Arabic faces: Ruqaa, Amiri, Reem Kufi and Kufi. Each button previews the greeting in that font.\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003ch2\u003eWhen the design already says it\u003c/h2\u003e\u003cdiv class=\"compare\"\u003e\u003csection\u003e\u003ch3\u003ePlain design\u003c/h3\u003e\u003cp\u003eYour chosen greeting and name are both drawn onto the card.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eDesign with its greeting built in\u003c/h3\u003e\u003cp\u003eThe greeting buttons are greyed with \u003cem\u003eThis design already has its greeting, so only your name is added.\u003c/em\u003e\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003cdiv class=\"example\"\u003e\u003cp\u003e\u003csmall\u003eFictional example\u003c/small\u003e\u003c/p\u003e\u003cp\u003eDesign 2 + \u003cspan\u003eعيدكم مبارك\u003c/span\u003e + “Sara” + Ruqaa. The card is saved with the description \u003ci\u003eعيدكم مبارك Sara\u003c/i\u003e under the Eid occasion.\u003c/p\u003e\u003c/div\u003e\u003ch2\u003eWhat it costs\u003c/h2\u003e\u003cdl class=\"metrics\"\u003e\u003cdiv\u003e\u003cdt\u003eUnlock template\u003c/dt\u003e\u003cdd\u003e5 lollipops, once\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eMake my card\u003c/dt\u003e\u003cdd\u003eNo charge\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eSend or save\u003c/dt\u003e\u003cdd\u003e1 lollipop per card\u003c/dd\u003e\u003c/div\u003e\u003c/dl\u003e\u003cp\u003eIf the template isn't unlocked, an \u003cb\u003eUnlock for 5\u003c/b\u003e panel sits at the top and the steps stay faded. \u003cb\u003eMake my card\u003c/b\u003e shows \u003cem\u003eMaking it...\u003c/em\u003e and then opens \u003ca href=\"#creation-page\"\u003eYour creation page\u003c/a\u003e. Next: \u003ca href=\"#send-greeting-card\"\u003eSend or save a greeting card\u003c/a\u003e.\u003c/p\u003e",
      "checks": [
        "Switch between greeting buttons and fonts and confirm the preview card redraws with each choice.",
        "Pick None, type a name, and confirm the preview shows only the name."
      ],
      "sources": [
        "src/pages/GreetingMaker.tsx"
      ]
    },
    {
      "goals": [
        "generate my sticker",
        "make the sticker from my photo",
        "add text to my sticker",
        "finish creating a sticker"
      ],
      "icon": "sparkles",
      "id": "generate-sticker",
      "title": "Generate my sticker",
      "summary": "On the details page, Generate my sticker crops and styles your photo, uploads it and opens the new sticker.",
      "parent": "",
      "keywords": [
        "Generate my sticker",
        "Inking your sticker up...",
        "Text on sticker",
        "Additional information",
        "Pick a style",
        "As is",
        "make sticker",
        "create sticker",
        "Change photo"
      ],
      "related": [
        "creation-page",
        "unlock-template",
        "add-template-photos"
      ],
      "routes": [
        "/create"
      ],
      "content": "\u003cp\u003eChoosing a photo on the Sticker page only prepares a draft. Nothing is uploaded or saved until you press \u003cb\u003eGenerate my sticker\u003c/b\u003e on the details page.\u003c/p\u003e\u003cdiv class=\"grid\"\u003e\u003csection\u003e\u003ch3\u003eLeft: preview\u003c/h3\u003e\u003cp\u003eYour photo in the round sticker frame, using the style you picked. \u003cb\u003eChange photo\u003c/b\u003e takes you back to the upload page.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eRight: details\u003c/h3\u003e\u003cul\u003e\u003cli\u003e\u003cb\u003eText on sticker:\u003c/b\u003e up to 80 characters\u003c/li\u003e\u003cli\u003e\u003cb\u003eAdditional information\u003c/b\u003e: pre-filled from your backstory, up to 500\u003c/li\u003e\u003cli\u003e\u003cb\u003eGenerate my sticker\u003c/b\u003e\u003c/li\u003e\u003c/ul\u003e\u003c/section\u003e\u003c/div\u003e\u003ch2\u003eWhat happens when you press it\u003c/h2\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003eCrop\u003c/summary\u003e\u003cp\u003eYour main photo is cropped to the sticker's exact shape on your device. If the browser can't read it, nothing is uploaded and you see \u003cem\u003eThis browser can't open that photo to fit it to the template. Please choose a JPG or PNG.\u003c/em\u003e\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eStyle\u003c/summary\u003e\u003cp\u003eIf you picked a style other than \u003cb\u003eAs is\u003c/b\u003e, the AI redraws the photo in that style. Any extra pictures are merged in. The ring and your caption are then drawn into the image.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eUpload\u003c/summary\u003e\u003cp\u003eThe finished image is saved to your account. The button reads \u003cem\u003eInking your sticker up...\u003c/em\u003e during the whole wait.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eDone\u003c/summary\u003e\u003cp\u003e\u003ca href=\"#creation-page\"\u003eYour creation page\u003c/a\u003e opens for the new sticker.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003cdiv class=\"compare\"\u003e\u003csection\u003e\u003ch3\u003eStyle: As is\u003c/h3\u003e\u003cp\u003eYour photo is kept as it is inside the round frame. No AI.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eStyle with example art\u003c/h3\u003e\u003cp\u003eThe note \u003cem\u003eThis vibe redraws your photo in its style with AI.\u003c/em\u003e appears. Expect a longer wait.\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eThe sticker is free and never asks to be unlocked. Other templates use the same button with their own label, such as \u003cb\u003eMake my postcard\u003c/b\u003e or \u003cb\u003eMake my gift bag\u003c/b\u003e. If something fails, an error toast appears and the button becomes available again.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003eBefore this: \u003ca href=\"#add-template-photos\"\u003eAdd pictures and a story to a template\u003c/a\u003e. After: \u003ca href=\"#save-to-library\"\u003eSave a creation to your library\u003c/a\u003e or \u003ca href=\"#send-to-live-feed\"\u003eSend your creation to the live feed\u003c/a\u003e.\u003c/p\u003e",
      "checks": [
        "Upload a photo on the Sticker page, continue, press Generate my sticker and confirm the button shows Inking your sticker up... before the result page opens.",
        "Type a caption in Text on sticker and confirm it appears on the preview before generating."
      ],
      "sources": [
        "src/pages/Create.tsx",
        "src/lib/auth.tsx",
        "src/components/VibePicker.tsx"
      ]
    },
    {
      "goals": [
        "change the product type",
        "pick a postcard size",
        "switch what I'm making",
        "change format before generating"
      ],
      "icon": "sliders-horizontal",
      "id": "choose-product-type",
      "title": "Choose what you're making",
      "summary": "The What are you making? dropdown on the details page switches product type and size before you generate.",
      "parent": "generate-sticker",
      "keywords": [
        "What are you making?",
        "product type",
        "size",
        "format",
        "A5",
        "13 × 18 cm",
        "dropdown",
        "switch template",
        "postcard size",
        "envelope C6 A7"
      ],
      "related": [
        "edit-postcard-design"
      ],
      "routes": [
        "/create"
      ],
      "content": "\u003cp\u003eThe details page opens set to the type you came from, such as \u003cb\u003ePostcard · A5 (14.8 × 21 cm) — 5 lollipops\u003c/b\u003e. The \u003cb\u003eWhat are you making?\u003c/b\u003e dropdown lets you change it without uploading again. Each option includes its size and unlock price.\u003c/p\u003e\u003ch2\u003eWhat changes when you switch\u003c/h2\u003e\u003ctable\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eSwitch to\u003c/th\u003e\u003cth\u003ePreview\u003c/th\u003e\u003cth\u003eFields\u003c/th\u003e\u003cth\u003eButton\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eSticker (digital, free)\u003c/td\u003e\u003ctd\u003eRound frame, your style\u003c/td\u003e\u003ctd\u003eText on sticker\u003c/td\u003e\u003ctd\u003eGenerate my sticker\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003ePostcard · 13 × 18 cm\u003c/td\u003e\u003ctd\u003ePostcard shape\u003c/td\u003e\u003ctd\u003eText on postcard\u003c/td\u003e\u003ctd\u003eMake my postcard\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eStory postcard\u003c/td\u003e\u003ctd\u003eStory card\u003c/td\u003e\u003ctd\u003eLayout, Title, The story, Measurements\u003c/td\u003e\u003ctd\u003eMake my postcard\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eWrapping paper · A2\u003c/td\u003e\u003ctd\u003eRepeating pattern\u003c/td\u003e\u003ctd\u003eNo text field\u003c/td\u003e\u003ctd\u003eMake my wrapping paper\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eMonogram · 10 × 10 cm\u003c/td\u003e\u003ctd\u003eSquare\u003c/td\u003e\u003ctd\u003eInitials:\u003c/td\u003e\u003ctd\u003eMake my monogram\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003ch2\u003eWhat stays the same\u003c/h2\u003e\u003cul\u003e\u003cli\u003eYour pictures and the text you've typed\u003c/li\u003e\u003cli\u003eThe size line under the preview, which updates to the new size (e.g. \u003ci\u003eC6 · 11.4 × 16.2 cm\u003c/i\u003e)\u003c/li\u003e\u003c/ul\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eOnly stickers use the style you picked. Every other type uses the default style. If the new type isn't unlocked yet, the preview becomes locked. See \u003ca href=\"#unlock-template\"\u003eUnlock a locked template\u003c/a\u003e.\u003c/p\u003e\u003c/aside\u003e\u003cdiv class=\"compare\"\u003e\u003csection\u003e\u003ch3\u003eStarted from your own photo\u003c/h3\u003e\u003cp\u003eThe dropdown lists all 17 types, from Sticker to Wrapping paper.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eStarted from a postcard design\u003c/h3\u003e\u003cp\u003eOnly \u003cb\u003ePostcard · A5\u003c/b\u003e and \u003cb\u003ePostcard · 13 × 18 cm\u003c/b\u003e are listed, because the design is a finished postcard.\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003cp\u003eRelated: \u003ca href=\"#edit-postcard-design\"\u003ePersonalize a postcard design\u003c/a\u003e, \u003ca href=\"#generate-sticker\"\u003eGenerate my sticker\u003c/a\u003e.\u003c/p\u003e",
      "checks": [
        "After continuing from a postcard design, open What are you making? and confirm only the two postcard sizes are listed.",
        "Switch from Postcard to Wrapping paper and confirm the text field disappears and the button reads Make my wrapping paper."
      ],
      "sources": [
        "src/pages/Create.tsx"
      ]
    },
    {
      "goals": [
        "unlock a template",
        "spend lollipops on a template",
        "unlock a postcard",
        "fix a locked preview"
      ],
      "icon": "key-round",
      "id": "unlock-template",
      "title": "Unlock a locked template",
      "summary": "On the details page, a locked template is unlocked once by spending lollipops, or sends you to Get lollipops if you don't have enough.",
      "parent": "generate-sticker",
      "keywords": [
        "This template is locked",
        "Unlock it with",
        "Unlock for",
        "Unlock",
        "Get lollipops",
        "spend lollipops",
        "locked template",
        "pay to unlock"
      ],
      "related": [
        "lollipops"
      ],
      "routes": [
        "/create"
      ],
      "content": "\u003cp\u003eWhen the selected type hasn't been unlocked, the preview on the details page is covered by a panel that says \u003cb\u003eThis template is locked\u003c/b\u003e and \u003cb\u003eUnlock it with\u003c/b\u003e the price. The main button below it changes too.\u003c/p\u003e\u003cdiv class=\"compare\"\u003e\u003csection\u003e\u003ch3\u003eBalance covers the price\u003c/h3\u003e\u003cp\u003eThe button reads \u003cb\u003eUnlock for 5\u003c/b\u003e with a lollipop icon, and there's a black \u003cb\u003eUnlock\u003c/b\u003e button on the preview. Pressing either spends the lollipops. The overlay disappears and the generate button returns.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eBalance too low\u003c/h3\u003e\u003cp\u003eBoth buttons read \u003cb\u003eGet lollipops\u003c/b\u003e. Pressing one opens the purchase dialog. Nothing is spent.\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003eBefore: 12 lollipops\u003c/summary\u003e\u003cp\u003eWedding invitation selected. The preview says \u003cem\u003eUnlock it with 10\u003c/em\u003e.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003ePress Unlock for 10\u003c/summary\u003e\u003cp\u003eThe balance pill in the header drops to 2. The preview becomes visible.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eAfter\u003c/summary\u003e\u003cp\u003e\u003cb\u003eMake my invitation\u003c/b\u003e is available. Wedding invitations stay unlocked for later pieces and won't be charged again.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003ch2\u003eGood to know\u003c/h2\u003e\u003cul\u003e\u003cli\u003eYou pay per type, not per template. Postcard A5 and 13 × 18 cm are unlocked separately, and so are Envelope C6 and A7.\u003c/li\u003e\u003cli\u003eThe template card on Create always shows its price, even after you've unlocked it.\u003c/li\u003e\u003cli\u003eSticker is always free and never locked.\u003c/li\u003e\u003cli\u003eStory postcard and Digital greeting cards show the same unlock panel at the top of their own pages. Their steps stay faded until you unlock.\u003c/li\u003e\u003c/ul\u003e\u003cp\u003eRelated: \u003ca href=\"#lollipops\"\u003eBuy lollipops\u003c/a\u003e, \u003ca href=\"#template-access\"\u003eOpen a template when signed out or low on lollipops\u003c/a\u003e, \u003ca href=\"#choose-product-type\"\u003eChoose what you're making\u003c/a\u003e.\u003c/p\u003e",
      "checks": [
        "With enough lollipops, select a locked type, press Unlock for and confirm the header balance drops by that price and the overlay disappears.",
        "With too few lollipops, press the locked button and confirm the Get lollipops dialog opens without changing the balance."
      ],
      "sources": [
        "src/pages/Create.tsx",
        "src/components/Lollipops.tsx"
      ]
    },
    {
      "goals": [
        "view my finished sticker",
        "open a creation's page",
        "see what I can do with my creation",
        "look at someone else's sticker"
      ],
      "icon": "image",
      "id": "creation-page",
      "title": "Your creation page",
      "summary": "Each creation has its own page showing the artwork, with owner-only buttons that depend on the type.",
      "parent": "",
      "keywords": [
        "Your sticker",
        "Ready to save or print",
        "result page",
        "sticker page",
        "creation",
        "/sticker",
        "AI styling coming soon"
      ],
      "related": [
        "order-prints",
        "your-library",
        "send-to-live-feed"
      ],
      "routes": [
        "/sticker/:id"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eYour sticker\u003c/h2\u003e\u003cp\u003eAfter making something, or tapping it in \u003ca href=\"#your-library\"\u003eyour library\u003c/a\u003e or the \u003ca href=\"#live-feed\"\u003efeed\u003c/a\u003e, you land here. The artwork pops in on the left. The heading reads \u003cstrong\u003eYour sticker\u003c/strong\u003e with “Ready to save or print.” A back arrow returns to the live feed.\u003c/p\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eIf your template isn't AI-styled yet, a pink note says \u003cem\u003eAI styling in your vibe is coming soon. For now your photo is framed in your template.\u003c/em\u003e\u003c/p\u003e\u003c/aside\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eOwner or visitor?\u003c/h3\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch4\u003eIt's yours (made on this device)\u003c/h4\u003e\u003cp\u003eYou see the action buttons below.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eSomeone else's\u003c/h4\u003e\u003cp\u003eYou see the artwork and one button, \u003cstrong\u003eUpload your sticker\u003c/strong\u003e, which takes you to the templates.\u003c/p\u003e\u003c/div\u003e\u003c/div\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eButtons by type\u003c/h3\u003e\u003ctable\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eButton\u003c/th\u003e\u003cth\u003eSticker, postcard, print\u003c/th\u003e\u003cth\u003eStory postcard\u003c/th\u003e\u003cth\u003eDigital greeting card\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003e\u003ca href=\"#save-to-library\"\u003eSave to library\u003c/a\u003e\u003c/td\u003e\u003ctd\u003e✓\u003c/td\u003e\u003ctd\u003e✓\u003c/td\u003e\u003ctd\u003e✓\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003e\u003ca href=\"#send-to-live-feed\"\u003eSend to live feed\u003c/a\u003e\u003c/td\u003e\u003ctd\u003e✓\u003c/td\u003e\u003ctd\u003e✓\u003c/td\u003e\u003ctd\u003e✓\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003e\u003ca href=\"#save-story-postcard\"\u003eSave to my phone\u003c/a\u003e\u003c/td\u003e\u003ctd\u003e–\u003c/td\u003e\u003ctd\u003e✓ free\u003c/td\u003e\u003ctd\u003e–\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003e\u003ca href=\"#send-greeting-card\"\u003eSend or save the card\u003c/a\u003e\u003c/td\u003e\u003ctd\u003e–\u003c/td\u003e\u003ctd\u003e–\u003c/td\u003e\u003ctd\u003e✓ 1 lollipop\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003e\u003ca href=\"#order-prints\"\u003ePrint\u003c/a\u003e\u003c/td\u003e\u003ctd\u003e✓\u003c/td\u003e\u003ctd\u003e✓\u003c/td\u003e\u003ctd\u003e–\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003cp\u003e\u003csmall\u003eUnder the send button, a note explains that every sticker is checked before it goes live. The note disappears once it's approved.\u003c/small\u003e\u003c/p\u003e\u003c/section\u003e\u003cdetails\u003e\u003csummary\u003e“We couldn't find this sticker.”\u003c/summary\u003e\u003cp\u003eThis message appears when the link is wrong or the creation was removed. It offers \u003cem\u003eMake a new sticker\u003c/em\u003e instead.\u003c/p\u003e\u003c/details\u003e",
      "checks": [
        "Opening someone else's approved sticker from the feed shows the artwork and only an Upload your sticker button.",
        "A story postcard's page shows Save to my phone and Print, but a digital greeting card's page has no Print."
      ],
      "sources": [
        "src/pages/Result.tsx",
        "src/components/StickerArt.tsx"
      ]
    },
    {
      "goals": [
        "save my sticker to my library",
        "keep a creation privately",
        "save without sharing publicly"
      ],
      "icon": "bookmark",
      "id": "save-to-library",
      "title": "Save a creation to your library",
      "summary": "Save to library keeps your creation privately on this device, then shows as saved and disabled.",
      "parent": "creation-page",
      "keywords": [
        "Save to library",
        "Saved to your library",
        "keep sticker",
        "bookmark creation",
        "private save"
      ],
      "related": [
        "your-library"
      ],
      "routes": [
        "/sticker/:id"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eKeep it, privately\u003c/h2\u003e\u003cp\u003eOn your own \u003ca href=\"#creation-page\"\u003ecreation page\u003c/a\u003e, \u003cstrong\u003eSave to library\u003c/strong\u003e is the first button.\u003c/p\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003eBefore\u003c/summary\u003e\u003cp\u003e[ Save to library ]\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003ePressed\u003c/summary\u003e\u003cp\u003eBoth save and send are briefly disabled while it saves.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eAfter\u003c/summary\u003e\u003cp\u003eToast and button now read \u003cstrong\u003e✓ Saved to your library\u003c/strong\u003e. The button stays greyed out because there's nothing more to do.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eWhat it does and doesn't do\u003c/h3\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch4\u003eDoes\u003c/h4\u003e\u003cul\u003e\u003cli\u003eAdds it to \u003ca href=\"#your-library\"\u003eYour library\u003c/a\u003e on the live feed page\u003c/li\u003e\u003cli\u003eMakes it available under \u003cem\u003eChoose from your library\u003c/em\u003e when \u003ca href=\"#share-to-feed\"\u003euploading to the feed\u003c/a\u003e\u003c/li\u003e\u003c/ul\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eDoesn't\u003c/h4\u003e\u003cul\u003e\u003cli\u003ePublish anything, which only \u003ca href=\"#send-to-live-feed\"\u003eSend to live feed\u003c/a\u003e does\u003c/li\u003e\u003cli\u003eDownload a file to your phone\u003c/li\u003e\u003cli\u003eCost lollipops\u003c/li\u003e\u003c/ul\u003e\u003c/div\u003e\u003c/div\u003e\u003cp\u003e\u003csmall\u003eThe library belongs to this device, as the library heading says: “Stickers you saved on this device.”\u003c/small\u003e\u003c/p\u003e\u003c/section\u003e",
      "checks": [
        "After pressing Save to library, the button reads ✓ Saved to your library and can't be pressed again.",
        "Returning to the live feed shows the creation in the Your library section."
      ],
      "sources": [
        "src/pages/Result.tsx"
      ]
    },
    {
      "goals": [
        "send my creation to the live feed",
        "submit a sticker for approval",
        "share my story card to Stories",
        "check if my sticker was approved"
      ],
      "icon": "send",
      "id": "send-to-live-feed",
      "title": "Send your creation to the live feed",
      "summary": "Send to live feed puts your creation in the moderator queue, and it goes public only after approval.",
      "parent": "creation-page",
      "keywords": [
        "Send to live feed",
        "Sent for review",
        "On the live feed",
        "submit for approval",
        "publish sticker",
        "share publicly",
        "moderation"
      ],
      "related": [
        "review-submissions",
        "share-to-feed"
      ],
      "routes": [
        "/sticker/:id"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eFrom private to public, with a check in between\u003c/h2\u003e\u003cp\u003eOn your own \u003ca href=\"#creation-page\"\u003ecreation page\u003c/a\u003e, press \u003cstrong\u003eSend to live feed\u003c/strong\u003e. Nothing goes public immediately. A person reviews it first.\u003c/p\u003e\u003col class=\"flow\"\u003e\u003cli\u003e\u003cstrong\u003eSend to live feed\u003c/strong\u003e\u003cbr\u003eToast: “Sent! We'll check it before it goes on the live feed.”\u003c/li\u003e\u003cli\u003e\u003cstrong\u003e✓ Sent for review\u003c/strong\u003e\u003cbr\u003eThe button is locked and the item waits in \u003ca href=\"#review-submissions\"\u003eReview stickers\u003c/a\u003e.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003e✓ On the live feed\u003c/strong\u003e\u003cbr\u003eAfter a moderator \u003ca href=\"#approve-submission\"\u003eapproves\u003c/a\u003e it, it joins the reel.\u003c/li\u003e\u003c/ol\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eWhere it shows up\u003c/h3\u003e\u003ctable\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eWhat you made\u003c/th\u003e\u003cth\u003eOnce approved\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eSticker or print\u003c/td\u003e\u003ctd\u003eThe \u003ca href=\"#live-feed\"\u003elive feed\u003c/a\u003e reel\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eStory postcard\u003c/td\u003e\u003ctd\u003eThe Stories carousel on \u003ca href=\"#story-of-space\"\u003eStory of Space\u003c/a\u003e. The note reads “We check every story card before it joins the stories.”\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003c/section\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eThis is separate from \u003ca href=\"#save-to-library\"\u003eSave to library\u003c/a\u003e, which only keeps it privately. You can do either, both, or neither. Sending can't be undone from this page. A moderator can \u003ca href=\"#remove-submission\"\u003eremove it\u003c/a\u003e.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003e\u003csmall\u003eTo share an image you didn't make here, use \u003ca href=\"#share-to-feed\"\u003eUpload your sticker\u003c/a\u003e on the feed.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "After pressing Send to live feed, the button reads ✓ Sent for review and is disabled.",
        "Once a moderator approves it, the button reads ✓ On the live feed and the review note is gone."
      ],
      "sources": [
        "src/pages/Result.tsx"
      ]
    },
    {
      "goals": [
        "send my greeting card",
        "save a digital greeting card to my phone",
        "download the greeting card image",
        "share a greeting card from my phone"
      ],
      "icon": "gift",
      "id": "send-greeting-card",
      "title": "Send or save a greeting card",
      "summary": "Send or save the card spends one lollipop the first time, then saves or shares the card image.",
      "parent": "creation-page",
      "keywords": [
        "Send or save the card",
        "digital greeting card",
        "lollipop",
        "download card",
        "share card",
        "JPG",
        "greeting"
      ],
      "related": [
        "make-greeting-card",
        "lollipops"
      ],
      "routes": [
        "/sticker/:id"
      ],
      "content": "\u003csection\u003e\u003ch2\u003ePay once, send as often as you like\u003c/h2\u003e\u003cp\u003eA digital greeting card is never printed. Instead, its \u003ca href=\"#creation-page\"\u003epage\u003c/a\u003e has a main button, \u003cstrong\u003eSend or save the card\u003c/strong\u003e, with a lollipop price tag beside it.\u003c/p\u003e\u003cdl class=\"metrics\"\u003e\u003cdiv\u003e\u003cdt\u003eFirst send or save\u003c/dt\u003e\u003cdd\u003e1 lollipop\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eEvery time after\u003c/dt\u003e\u003cdd\u003eFree\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eFile\u003c/dt\u003e\u003cdd\u003eJPG\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003ePrint option\u003c/dt\u003e\u003cdd\u003eNone\u003c/dd\u003e\u003c/div\u003e\u003c/dl\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eWhat happens when you press it\u003c/h3\u003e\u003cdiv class=\"tabs\"\u003e\u003cdetails\u003e\u003csummary\u003eEnough lollipops\u003c/summary\u003e\u003col class=\"steps\"\u003e\u003cli\u003eThe button reads \u003cem\u003eGetting it ready...\u003c/em\u003e\u003c/li\u003e\u003cli\u003e1 lollipop is taken from your balance.\u003c/li\u003e\u003cli\u003eThe card is drawn as one picture.\u003c/li\u003e\u003cli\u003eOn phones that support it, the share sheet opens so you can send it in a chat. Otherwise it downloads, e.g. \u003cem\u003eeid-mubarak-sara.jpg\u003c/em\u003e (fictional).\u003c/li\u003e\u003c/ol\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eNot enough lollipops\u003c/summary\u003e\u003cp\u003eNothing is charged or saved. The lollipop window opens so you can \u003ca href=\"#lollipops\"\u003ebuy lollipops\u003c/a\u003e, then press the button again.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eAlready paid\u003c/summary\u003e\u003cp\u003eThe price tag is gone and the card saves or shares straight away.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003c/section\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eClosing the share sheet without sending isn't an error, and your lollipop has already been spent, so the next try is free. To make a card, see \u003ca href=\"#make-greeting-card\"\u003eMake a digital greeting card\u003c/a\u003e.\u003c/p\u003e\u003c/aside\u003e",
      "checks": [
        "With 0 lollipops, pressing Send or save the card opens the lollipop purchase instead of saving.",
        "After the first paid save, the lollipop price no longer appears on the button."
      ],
      "sources": [
        "src/pages/Result.tsx"
      ]
    },
    {
      "goals": [
        "save my story postcard to my phone",
        "download the story card",
        "get an image of my story card",
        "share my story card from my phone"
      ],
      "icon": "download",
      "id": "save-story-postcard",
      "title": "Save a story postcard to your phone",
      "summary": "Save to my phone draws your whole story postcard as a PNG and saves or shares it for free.",
      "parent": "creation-page",
      "keywords": [
        "Save to my phone",
        "story postcard",
        "story card",
        "download PNG",
        "save card image",
        "free download"
      ],
      "related": [
        "make-story-postcard"
      ],
      "routes": [
        "/sticker/:id"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eThe whole card, as one picture\u003c/h2\u003e\u003cp\u003eOn your story postcard's \u003ca href=\"#creation-page\"\u003epage\u003c/a\u003e, \u003cstrong\u003eSave to my phone\u003c/strong\u003e redraws the complete card: sketch, title, story, measurements, punched chevron edge and dashed fold. It keeps the real card's 21 × 12.8 cm proportions and your chosen layout.\u003c/p\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch3\u003eStory postcard\u003c/h3\u003e\u003cul\u003e\u003cli\u003eSave to my phone\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eFree\u003c/strong\u003e, every time\u003c/li\u003e\u003cli\u003ePNG\u003c/li\u003e\u003cli\u003eCan also be printed\u003c/li\u003e\u003c/ul\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch3\u003eDigital greeting card\u003c/h3\u003e\u003cul\u003e\u003cli\u003eSend or save the card\u003c/li\u003e\u003cli\u003e1 lollipop the first time\u003c/li\u003e\u003cli\u003eJPG\u003c/li\u003e\u003cli\u003eNever printed\u003c/li\u003e\u003c/ul\u003e\u003cp\u003e\u003csmall\u003eSee \u003ca href=\"#send-greeting-card\"\u003eSend or save a greeting card\u003c/a\u003e.\u003c/small\u003e\u003c/p\u003e\u003c/div\u003e\u003c/div\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eExample\u003c/h3\u003e\u003cfigure class=\"example\"\u003e\u003cp\u003eTitle: \u003cem\u003eGrandma's Brass Tray\u003c/em\u003e (fictional)\u003c/p\u003e\u003cp\u003e→ \u003cstrong\u003egrandma-s-brass-tray.png\u003c/strong\u003e\u003c/p\u003e\u003cfigcaption\u003eThe file name comes from the title. Untitled cards become \u003cem\u003estory-card.png\u003c/em\u003e.\u003c/figcaption\u003e\u003c/figure\u003e\u003cp\u003eOn phones that support it, the share sheet opens. Otherwise the file downloads.\u003c/p\u003e\u003c/section\u003e\u003cp\u003eWant it on paper instead? Use \u003ca href=\"#order-prints\"\u003ePrint\u003c/a\u003e. Want it in the Stories carousel? Use \u003ca href=\"#send-to-live-feed\"\u003eSend to live feed\u003c/a\u003e.\u003c/p\u003e",
      "checks": [
        "On a story postcard's page, Save to my phone shows Getting it ready... and then offers a PNG named after the card's title.",
        "No lollipops are deducted after saving a story postcard."
      ],
      "sources": [
        "src/pages/Result.tsx",
        "src/components/StoryCard.tsx"
      ]
    },
    {
      "goals": [
        "find my saved stickers",
        "open a creation I saved earlier",
        "see my library",
        "get back to a sticker I made"
      ],
      "icon": "archive",
      "id": "your-library",
      "title": "Your library",
      "summary": "Your library, on the live feed page, lists every creation you saved on this device and links to each one.",
      "parent": "",
      "keywords": [
        "Your library",
        "Stickers you saved on this device",
        "my stickers",
        "saved creations",
        "my collection"
      ],
      "related": [
        "save-to-library",
        "creation-page"
      ],
      "routes": [
        "/feed"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eYour stickers, below the reel\u003c/h2\u003e\u003cp\u003eScroll down the \u003ca href=\"#live-feed\"\u003elive feed\u003c/a\u003e page to find \u003cstrong\u003eYour library\u003c/strong\u003e: “Stickers you saved on this device.” Each item is shown as a circle in a grid that fits as many columns as the screen allows.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eWhen it appears\u003c/h3\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003eNothing saved\u003c/summary\u003e\u003cp\u003eThe section isn't shown at all, and the page ends after the reel.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eFirst save\u003c/summary\u003e\u003cp\u003eAfter you \u003ca href=\"#save-to-library\"\u003eSave to library\u003c/a\u003e, the section appears with one item.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eGrowing\u003c/summary\u003e\u003cp\u003eStickers, postcards and cards all appear together in the grid.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eWhat a tap does\u003c/h3\u003e\u003cp\u003eEach item opens its \u003ca href=\"#creation-page\"\u003ecreation page\u003c/a\u003e, where you can print it, send it for review or save it to your phone.\u003c/p\u003e\u003c/section\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eThe library is tied to \u003cstrong\u003ethis device\u003c/strong\u003e. On another phone or browser, you start with an empty library.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003e\u003csmall\u003eThe same items appear under \u003cem\u003eChoose from your library\u003c/em\u003e when you \u003ca href=\"#share-to-feed\"\u003eupload to the feed\u003c/a\u003e.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "After saving one creation, a Your library section appears below the reel on the live feed.",
        "Tapping a library item opens its creation page with the owner buttons."
      ],
      "sources": [
        "src/pages/Home.tsx"
      ]
    },
    {
      "goals": [
        "order printed stickers",
        "print my postcard",
        "place a print order",
        "choose paper type and quantity",
        "see my order number"
      ],
      "icon": "printer",
      "id": "order-prints",
      "title": "Order printed stickers",
      "summary": "Print your sticker takes a quantity, paper type, name and +965 number, then places an order paid later.",
      "parent": "",
      "keywords": [
        "Print",
        "Print your sticker",
        "Place order",
        "Order received",
        "Quantity",
        "Paper type",
        "Cardstock",
        "KD",
        "+965"
      ],
      "related": [
        "creation-page"
      ],
      "routes": [
        "/print/:id"
      ],
      "content": "\u003csection\u003e\u003ch2\u003eFrom screen to paper\u003c/h2\u003e\u003cp\u003ePress \u003cstrong\u003ePrint\u003c/strong\u003e on your own \u003ca href=\"#creation-page\"\u003ecreation page\u003c/a\u003e to open \u003cstrong\u003ePrint your sticker\u003c/strong\u003e. Digital greeting cards have no Print button.\u003c/p\u003e\u003col class=\"steps\"\u003e\u003cli\u003e\u003cstrong\u003eQuantity\u003c/strong\u003e: use − and +, from 1 to 99.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003ePaper type\u003c/strong\u003e: Sticker, Normal or Cardstock. Wrapping paper skips this and always prints on normal paper.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eName\u003c/strong\u003e: required.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003ePhone number\u003c/strong\u003e: Kuwaiti number after the fixed \u003cem\u003e+965\u003c/em\u003e, e.g. 5000 0000.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003ePlace order\u003c/strong\u003e: changes to \u003cem\u003ePlacing order...\u003c/em\u003e while it sends.\u003c/li\u003e\u003c/ol\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003ePrices\u003c/h3\u003e\u003ctable\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eItem\u003c/th\u003e\u003cth\u003eEach\u003c/th\u003e\u003cth\u003e× 3\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eSticker\u003c/td\u003e\u003ctd\u003e1.000 KD\u003c/td\u003e\u003ctd\u003e3.000 KD\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003ePostcards, story postcards, invitations\u003c/td\u003e\u003ctd\u003e1.110 KD\u003c/td\u003e\u003ctd\u003e3.330 KD\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eGift bag or box print\u003c/td\u003e\u003ctd\u003e2.000 KD\u003c/td\u003e\u003ctd\u003e6.000 KD\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eA2 wrapping paper\u003c/td\u003e\u003ctd\u003e3.000 KD\u003c/td\u003e\u003ctd\u003e9.000 KD\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003cp\u003e\u003csmall\u003eThe total updates as you change the quantity. Paper type doesn't change the price.\u003c/small\u003e\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eAfter you order\u003c/h3\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch4\u003eBefore\u003c/h4\u003e\u003cp\u003eThe form with \u003cem\u003eTotal price\u003c/em\u003e and \u003cem\u003ePlace order\u003c/em\u003e.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eAfter\u003c/h4\u003e\u003cp\u003e\u003cstrong\u003eOrder received\u003c/strong\u003e\u003c/p\u003e\u003cp\u003e“Online payment isn't connected yet. We'll message you on this number to arrange payment and delivery.”\u003c/p\u003e\u003cp\u003eOrder: \u003cb\u003eK3F9QX2A\u003c/b\u003e · 2.220 KD \u003csmall\u003e(example)\u003c/small\u003e\u003c/p\u003e\u003cp\u003e[ Live feed ]\u003c/p\u003e\u003c/div\u003e\u003c/div\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eNo money changes hands in the app. Payment and delivery are arranged by message. Lollipops aren't used for prints.\u003c/p\u003e\u003c/aside\u003e\u003c/section\u003e\u003cdetails\u003e\u003csummary\u003e“We couldn't find this sticker.”\u003c/summary\u003e\u003cp\u003eYou can only print your own creations. Opening a print link for someone else's shows this message with \u003cem\u003eMake a new sticker\u003c/em\u003e.\u003c/p\u003e\u003c/details\u003e",
      "checks": [
        "Raising the quantity to 3 for a sticker shows a total of 3.000 KD.",
        "After Place order, Order received shows an 8-character order number and the total."
      ],
      "sources": [
        "src/pages/Print.tsx"
      ]
    },
    {
      "goals": [
        "buy lollipops",
        "top up my balance",
        "check my lollipop balance",
        "open the lollipop dialog"
      ],
      "icon": "wallet",
      "id": "lollipops",
      "title": "Buy lollipops",
      "summary": "Tap the lollipop balance pill in the header to open Get lollipops and buy a pack.",
      "parent": "",
      "keywords": [
        "lollipops",
        "Get lollipops",
        "Buy",
        "balance",
        "Most popular",
        "KD",
        "KNET",
        "top up",
        "credits",
        "You have"
      ],
      "related": [
        "unlock-template",
        "template-access"
      ],
      "routes": [],
      "content": "\u003cp\u003eLollipops are 7erz's currency for unlocking templates. Your balance is in the pink pill at the top right of every page. Tap it to open \u003cb\u003eGet lollipops\u003c/b\u003e.\u003c/p\u003e\u003ch2\u003ePacks\u003c/h2\u003e\u003ctable\u003e\u003ccaption\u003eOne lollipop is worth 0.250 KD. There's no bulk discount.\u003c/caption\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003ePack\u003c/th\u003e\u003cth\u003ePrice\u003c/th\u003e\u003cth\u003e\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003e10 lollipops\u003c/td\u003e\u003ctd\u003e2.500 KD\u003c/td\u003e\u003ctd\u003e\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003e20 lollipops\u003c/td\u003e\u003ctd\u003e5.000 KD\u003c/td\u003e\u003ctd\u003eMost popular\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003e60 lollipops\u003c/td\u003e\u003ctd\u003e15.000 KD\u003c/td\u003e\u003ctd\u003e\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003col class=\"flow\"\u003e\u003cli\u003eTap the balance pill\u003c/li\u003e\u003cli\u003eRead \u003cem\u003eYou have N lollipops\u003c/em\u003e\u003c/li\u003e\u003cli\u003ePress \u003cb\u003eBuy\u003c/b\u003e next to a pack\u003c/li\u003e\u003cli\u003eToast: \u003cem\u003e20 lollipops added\u003c/em\u003e. The dialog closes and the pill counts up\u003c/li\u003e\u003c/ol\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eThe dialog footer says \u003cem\u003ePay with KNET or card.\u003c/em\u003e and \u003cem\u003ePreview: lollipops are added without a charge.\u003c/em\u003e In this preview build, Buy adds lollipops right away without taking payment.\u003c/p\u003e\u003c/aside\u003e\u003ch2\u003eOther ways lollipops arrive\u003c/h2\u003e\u003cdl class=\"metrics\"\u003e\u003cdiv\u003e\u003cdt\u003eNew account\u003c/dt\u003e\u003cdd\u003e11, once\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eEach day you open the app\u003c/dt\u003e\u003cdd\u003e+1 while under 11\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eBought while signed out\u003c/dt\u003e\u003cdd\u003eMoved to your account at sign-in\u003c/dd\u003e\u003c/div\u003e\u003c/dl\u003e\u003cp\u003eWhen you're signed out, the dialog also shows \u003cb\u003eSign up to create free stickers\u003c/b\u003e, which links to sign-up. Close it with ×, Escape or a tap outside.\u003c/p\u003e\u003cp\u003eSpending: \u003ca href=\"#unlock-template\"\u003eUnlock a locked template\u003c/a\u003e. The same dialog opens from greyed cards: \u003ca href=\"#template-access\"\u003eOpen a template when signed out or low on lollipops\u003c/a\u003e.\u003c/p\u003e",
      "checks": [
        "Tap the header lollipop pill, press Buy on the 10 pack, and confirm a 10 lollipops added toast and a balance 10 higher.",
        "Open the dialog and confirm the three packs are listed at 2.500, 5.000 and 15.000 KD."
      ],
      "sources": [
        "src/components/Lollipops.tsx",
        "src/components/LollipopRain.tsx"
      ]
    },
    {
      "goals": [
        "log in to my account",
        "sign up for an account",
        "create a 7erz account",
        "sign in with email and password"
      ],
      "icon": "log-in",
      "id": "log-in",
      "title": "Log in or sign up",
      "summary": "The login page signs you in with email and password or creates a new account that is confirmed by email.",
      "parent": "",
      "keywords": [
        "Log in",
        "Sign up",
        "Welcome back",
        "Create your 7erz account",
        "Email",
        "Password",
        "At least 10 characters.",
        "sign in",
        "register"
      ],
      "related": [
        "log-out",
        "template-access"
      ],
      "routes": [
        "/login"
      ],
      "content": "\u003ch2\u003eOne page, two tabs\u003c/h2\u003e\u003cp\u003eThe \u003cb\u003eLog in\u003c/b\u003e link at the top left of every page opens this form. A switch at the top changes between \u003cb\u003eLog in\u003c/b\u003e and \u003cb\u003eSign up\u003c/b\u003e. Both tabs also offer \u003ca href=\"#google-sign-in\"\u003eContinue with Google\u003c/a\u003e.\u003c/p\u003e\u003cdiv class=\"tabs\"\u003e\u003cdetails\u003e\u003csummary\u003eLog in\u003c/summary\u003e\u003cp\u003eHeading: \u003cb\u003eWelcome back\u003c/b\u003e. Enter your email and password, then press \u003cb\u003eLog in\u003c/b\u003e.\u003c/p\u003e\u003cul\u003e\u003cli\u003eOn success, you go straight to where you were headed, or to the making page by default.\u003c/li\u003e\u003cli\u003e“That email and password don't match.” means the password is wrong.\u003c/li\u003e\u003cli\u003e“There's no account with that email yet. Sign up instead.” means switch tabs.\u003c/li\u003e\u003c/ul\u003e\u003cp\u003eBelow the button: \u003ca href=\"#forgot-password\"\u003eForgot your password?\u003c/a\u003e\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eSign up\u003c/summary\u003e\u003cp\u003eHeading: \u003cb\u003eCreate your 7erz account\u003c/b\u003e, with a banner: “Sign up to create free stickers”. The password needs \u003cb\u003eat least 10 characters\u003c/b\u003e.\u003c/p\u003e\u003cp\u003ePressing \u003cb\u003eSign up\u003c/b\u003e doesn't sign you in yet. A message appears instead:\u003c/p\u003e\u003cblockquote\u003eWe sent a link to sara@example.com. Open it on any device to confirm your email and finish signing up.\u003c/blockquote\u003e\u003cp\u003eThen \u003ca href=\"#verify-email\"\u003everify your email\u003c/a\u003e.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003ch3\u003eArriving from somewhere else\u003c/h3\u003e\u003cp\u003eWhen you try to make something, or open an admin page, while signed out, you're sent here with the \u003cb\u003eSign up\u003c/b\u003e tab selected and the note “Sign up or log in to make a sticker.” After signing in, you return to that page.\u003c/p\u003e\u003cp\u003e\u003csmall\u003eIf you're already signed in, this page sends you on immediately. The \u003cb\u003eBack\u003c/b\u003e arrow returns to the live feed. To sign out, see \u003ca href=\"#log-out\"\u003eLog out\u003c/a\u003e.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "Open /login?mode=signup and confirm the Sign up tab and gift banner show first.",
        "Submit the Sign up tab with a 9-character password and confirm the form blocks it."
      ],
      "sources": [
        "src/pages/Login.tsx",
        "src/lib/auth.tsx",
        "src/components/Layout.tsx"
      ]
    },
    {
      "goals": [
        "sign in with Google",
        "sign up with my Google account",
        "log in without a password",
        "use Gmail to create an account"
      ],
      "icon": "shield-check",
      "id": "google-sign-in",
      "title": "Continue with Google",
      "summary": "Continue with Google signs you in or creates an account through Google with no confirmation email.",
      "parent": "log-in",
      "keywords": [
        "Continue with Google",
        "or use your email",
        "Google",
        "Gmail",
        "single sign-on",
        "OAuth",
        "Google sign-in was cancelled."
      ],
      "related": [
        "log-in"
      ],
      "routes": [
        "/login"
      ],
      "content": "\u003ch2\u003eSkip the password\u003c/h2\u003e\u003cp\u003eOn both the \u003cb\u003eLog in\u003c/b\u003e and \u003cb\u003eSign up\u003c/b\u003e tabs of \u003ca href=\"#log-in\"\u003eLog in or sign up\u003c/a\u003e, the \u003cb\u003eContinue with Google\u003c/b\u003e button sits above the email form, separated by the line “or use your email”.\u003c/p\u003e\u003col class=\"flow\"\u003e\u003cli\u003ePress \u003cb\u003eContinue with Google\u003c/b\u003e. It changes to “Loading...”.\u003c/li\u003e\u003cli\u003eYour browser goes to Google to choose an account.\u003c/li\u003e\u003cli\u003eGoogle sends you back to the page that started it, now signed in.\u003c/li\u003e\u003c/ol\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch4\u003eAlready have an account\u003c/h4\u003e\u003cp\u003eYou're simply signed in.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eNew to 7erz\u003c/h4\u003e\u003cp\u003eA new account is created with the same welcome and free lollipops as an email sign-up. \u003cstrong\u003eNo confirmation email is needed.\u003c/strong\u003e\u003c/p\u003e\u003c/div\u003e\u003c/div\u003e\u003ch3\u003eIf something goes wrong\u003c/h3\u003e\u003ctable\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eMessage\u003c/th\u003e\u003cth\u003eMeaning\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eGoogle sign-in was cancelled.\u003c/td\u003e\u003ctd\u003eYou backed out on Google's screen.\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eThat sign-in took too long. Please try again.\u003c/td\u003e\u003ctd\u003eThe round trip expired.\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eThis sign-in can't be finished here. Please try again.\u003c/td\u003e\u003ctd\u003eThe return didn't match the start, for example in another browser.\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eCouldn't start Google sign-in. Please try again.\u003c/td\u003e\u003ctd\u003eThe trip to Google never began.\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003cp\u003e\u003csmall\u003eThe button is hidden on the password reset form and after a sign-up email has been sent.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "Confirm Continue with Google appears on both the Log in and Sign up tabs but not on the Reset your password form.",
        "Cancel on Google's screen and confirm the Google sign-in was cancelled message appears on return."
      ],
      "sources": [
        "src/pages/Login.tsx",
        "src/components/GoogleSignIn.tsx"
      ]
    },
    {
      "goals": [
        "request a password reset link",
        "reset my forgotten password",
        "get a reset email",
        "I can't remember my password"
      ],
      "icon": "life-buoy",
      "id": "forgot-password",
      "title": "Request a password reset link",
      "summary": "Forgot your password? switches the login form to send a reset link to your email.",
      "parent": "log-in",
      "keywords": [
        "Forgot your password?",
        "Reset your password",
        "Send reset link",
        "Back to log in",
        "reset email",
        "forgot password",
        "recover account"
      ],
      "related": [
        "set-new-password"
      ],
      "routes": [
        "/login"
      ],
      "content": "\u003ch2\u003eAsk for a link\u003c/h2\u003e\u003cp\u003eThis is the first half of a reset. You request an email here, then \u003ca href=\"#set-new-password\"\u003eset a new password\u003c/a\u003e from the link.\u003c/p\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003eLog in tab\u003c/summary\u003e\u003cp\u003eUnder the \u003cb\u003eLog in\u003c/b\u003e button, press \u003cb\u003eForgot your password?\u003c/b\u003e. It only appears on the Log in tab.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eReset your password\u003c/summary\u003e\u003cp\u003eThe tabs and Google button disappear. The heading becomes \u003cb\u003eReset your password\u003c/b\u003e with “We'll email you a link to set a new one.” Only the \u003cb\u003eEmail\u003c/b\u003e field remains. Press \u003cb\u003eSend reset link\u003c/b\u003e.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eLink sent\u003c/summary\u003e\u003cblockquote\u003eWe sent a link to sara@example.com. Open it on any device to set a new password.\u003c/blockquote\u003e\u003cp\u003eYou can open the email on your phone even if you asked from a laptop.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eIf the address has no account, you'll see “There's no account with that email.” Nothing is sent.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003e\u003csmall\u003e\u003cb\u003eBack to log in\u003c/b\u003e under the form returns to the normal Log in tab and clears any message.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "On /login press Forgot your password? and confirm only the Email field and Send reset link remain.",
        "Submit a registered email and confirm the We sent a link... message names it."
      ],
      "sources": [
        "src/pages/Login.tsx"
      ]
    },
    {
      "goals": [
        "set a new password",
        "finish resetting my password",
        "choose a new password from the email link",
        "use my reset link"
      ],
      "icon": "key-round",
      "id": "set-new-password",
      "title": "Set a new password",
      "summary": "The reset link opens a Set a new password form that saves your password and signs you in.",
      "parent": "log-in",
      "keywords": [
        "Set a new password",
        "New password",
        "Save password",
        "Start making",
        "Back to log in",
        "reset link",
        "expired link"
      ],
      "related": [
        "forgot-password"
      ],
      "routes": [
        "/reset-password"
      ],
      "content": "\u003ch2\u003eFinish the reset\u003c/h2\u003e\u003cp\u003eOpen the link from the email you requested with \u003ca href=\"#forgot-password\"\u003eForgot your password?\u003c/a\u003e. It works in any browser or app, not only the one you used to ask.\u003c/p\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003eChecking the link\u003c/summary\u003e\u003cp\u003e“Loading...” appears briefly while the link is checked.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eForm\u003c/summary\u003e\u003cp\u003eHeading \u003cb\u003eSet a new password\u003c/b\u003e with a \u003cb\u003eNew password\u003c/b\u003e field (at least 10 characters) and a \u003cb\u003eSave password\u003c/b\u003e button.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eSaved\u003c/summary\u003e\u003cp\u003e“Your new password is saved and you're signed in.” Press \u003cb\u003eStart making\u003c/b\u003e to go to the creation area.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003ch3\u003eWhen the link doesn't work\u003c/h3\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch4\u003eDead link\u003c/h4\u003e\u003cp\u003eAlready used, expired or incomplete: “This link has expired or was already used. Please start again.” A \u003cb\u003eBack to log in\u003c/b\u003e button lets you request a fresh one.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003ePassword problem\u003c/h4\u003e\u003cp\u003eThe form stays open with a red message under the field, so you can try another password with the same link.\u003c/p\u003e\u003c/div\u003e\u003c/div\u003e\u003cp\u003e\u003csmall\u003eEach link works once. After saving, opening it again shows the expired message.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "Open a fresh reset link, save a 10+ character password and confirm the Start making button appears.",
        "Reopen the same link and confirm it shows the expired or already used message with Back to log in."
      ],
      "sources": [
        "src/pages/AuthLinks.tsx"
      ]
    },
    {
      "goals": [
        "verify my email",
        "confirm my new account",
        "finish signing up",
        "activate my account from the email"
      ],
      "icon": "circle-check",
      "id": "verify-email",
      "title": "Verify your email",
      "summary": "The sign-up confirmation link verifies your email, signs you in and takes you to start making.",
      "parent": "log-in",
      "keywords": [
        "Confirm your email",
        "Confirming your email...",
        "Your email is confirmed and you're signed in.",
        "Start making",
        "verification link",
        "activate account",
        "lollipops gift"
      ],
      "related": [
        "templates"
      ],
      "routes": [
        "/verify-email"
      ],
      "content": "\u003ch2\u003eOpening the link is the confirmation\u003c/h2\u003e\u003cp\u003eAfter pressing \u003cb\u003eSign up\u003c/b\u003e on \u003ca href=\"#log-in\"\u003eLog in or sign up\u003c/a\u003e, you get an email. Open the link on any device. There's nothing to fill in.\u003c/p\u003e\u003col class=\"timeline\"\u003e\u003cli\u003e\u003cstrong\u003eConfirming your email...\u003c/strong\u003e appears under the heading \u003cb\u003eConfirm your email\u003c/b\u003e.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eYour email is confirmed and you're signed in.\u003c/strong\u003e A \u003cb\u003eStart making\u003c/b\u003e button appears.\u003c/li\u003e\u003cli\u003eOnce the sign-in settles, you're taken to the making page automatically, where the welcome gift of lollipops is shown.\u003c/li\u003e\u003c/ol\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eIf the link is old, already used or incomplete, you'll see “This link has expired or was already used. Please start again.” A \u003cb\u003eSign up\u003c/b\u003e button returns you to the sign-up tab to try again.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003e\u003csmall\u003eUntil this step is done, admins see “Email not confirmed yet” for the account in \u003ca href=\"#accounts\"\u003eAccounts\u003c/a\u003e. Google sign-ups skip this page entirely. See \u003ca href=\"#google-sign-in\"\u003eContinue with Google\u003c/a\u003e. This page doesn't cover email address changes. See \u003ca href=\"#confirm-email-change\"\u003eConfirm a new email address\u003c/a\u003e.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "Open a fresh sign-up link and confirm it shows the confirmed message, then moves to the making page.",
        "Open the same link again and confirm the expired message with a Sign up button."
      ],
      "sources": [
        "src/pages/AuthLinks.tsx"
      ]
    },
    {
      "goals": [
        "confirm a new email address",
        "finish changing my email",
        "verify my updated email",
        "use the change of email link"
      ],
      "icon": "mail-open",
      "id": "confirm-email-change",
      "title": "Confirm a new email address",
      "summary": "The change-of-email link confirms your new address, but only in the browser where you requested the change.",
      "parent": "log-in",
      "keywords": [
        "Email",
        "Your new email is confirmed.",
        "Confirming your email...",
        "change email",
        "new address",
        "other browser",
        "confirmation link"
      ],
      "related": [
        "verify-email"
      ],
      "routes": [
        "/confirm-email"
      ],
      "content": "\u003ch2\u003eThe last step of changing your email\u003c/h2\u003e\u003cp\u003eWhen an account's email changes, the new address receives a confirmation link. Opening it shows a short page with the heading \u003cb\u003eEmail\u003c/b\u003e.\u003c/p\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003eOpening\u003c/summary\u003e\u003cp\u003e“Confirming your email...”\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eDone\u003c/summary\u003e\u003cp\u003e“Your new email is confirmed.” The address is updated. Unlike the sign-up and reset pages, there's no button to continue, so use the header to move on.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003ch3\u003eOpen it in the right place\u003c/h3\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch4\u003eSame browser that asked\u003c/h4\u003e\u003cp\u003eConfirmation works.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eAnother browser or phone app\u003c/h4\u003e\u003cp\u003e“This link only works in the browser where you asked to change your email. Please open it there.”\u003c/p\u003e\u003c/div\u003e\u003c/div\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eThis differs from \u003ca href=\"#verify-email\"\u003esign-up\u003c/a\u003e and \u003ca href=\"#set-new-password\"\u003epassword reset\u003c/a\u003e links, which work on any device. A used or expired link shows “This link has expired or was already used. Please start again.”\u003c/p\u003e\u003c/aside\u003e",
      "checks": [
        "Open a change-of-email link in the requesting browser and confirm Your new email is confirmed appears.",
        "Open the link in a different browser and confirm the only works in the browser message appears."
      ],
      "sources": [
        "src/pages/AuthLinks.tsx"
      ]
    },
    {
      "goals": [
        "log out",
        "sign out of my account",
        "leave my account on a shared device"
      ],
      "icon": "undo-2",
      "id": "log-out",
      "title": "Log out",
      "summary": "Log out at the top left signs you out and confirms with a toast.",
      "parent": "",
      "keywords": [
        "Log out",
        "You're logged out.",
        "sign out",
        "logout",
        "exit account"
      ],
      "related": [
        "log-in"
      ],
      "routes": [],
      "content": "\u003ch2\u003eTop left, one press\u003c/h2\u003e\u003cp\u003eThe top-left corner of every page holds your account link. It changes with your state.\u003c/p\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch4\u003eSigned in\u003c/h4\u003e\u003cp\u003eShows \u003cb\u003eLog out\u003c/b\u003e. Press it and you're signed out immediately, with no prompt. A toast confirms \u003cb\u003e“You're logged out.”\u003c/b\u003e\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eSigned out\u003c/h4\u003e\u003cp\u003eThe same spot shows \u003cb\u003eLog in\u003c/b\u003e, which opens \u003ca href=\"#log-in\"\u003eLog in or sign up\u003c/a\u003e.\u003c/p\u003e\u003c/div\u003e\u003c/div\u003e\u003ch3\u003eWhat changes\u003c/h3\u003e\u003cul\u003e\u003cli\u003eAdmin links (\u003cb\u003eReview\u003c/b\u003e, \u003cb\u003eAccounts\u003c/b\u003e, \u003cb\u003eStats\u003c/b\u003e) disappear from the header.\u003c/li\u003e\u003cli\u003eMaking something or opening an admin page now sends you to sign up or log in first.\u003c/li\u003e\u003cli\u003eYour account and saved work are untouched. Log back in to see them again.\u003c/li\u003e\u003c/ul\u003e",
      "checks": [
        "While signed in, press Log out and confirm the You're logged out toast appears and the link changes to Log in.",
        "As an admin, log out and confirm Review, Accounts and Stats leave the header."
      ],
      "sources": [
        "src/components/Layout.tsx"
      ]
    },
    {
      "goals": [
        "review stickers before they go live",
        "moderate the live feed",
        "see what is waiting for approval",
        "check what is on the live feed"
      ],
      "icon": "clipboard-check",
      "id": "review-submissions",
      "title": "Review stickers",
      "summary": "The admin-only Review stickers page lists uploads waiting for approval and everything already on the live feed.",
      "parent": "",
      "keywords": [
        "Review stickers",
        "Review",
        "Waiting for approval",
        "On the live feed",
        "moderation",
        "queue",
        "admin",
        "pending uploads"
      ],
      "related": [
        "send-to-live-feed",
        "live-feed"
      ],
      "routes": [
        "/review"
      ],
      "content": "\u003ch2\u003eOne page, two piles\u003c/h2\u003e\u003cp\u003eEvery sticker or postcard someone sends to the feed stops here first. Nothing reaches the public \u003ca href=\"#live-feed\"\u003eLive feed\u003c/a\u003e until an admin approves it. The page shows the same thing for every admin, and each pile shows its count in the heading.\u003c/p\u003e\u003cdiv class=\"grid\"\u003e\u003csection\u003e\u003ch3\u003eWaiting for approval (3)\u003c/h3\u003e\u003cp\u003eNew uploads, oldest decisions still open. Each card has \u003cb\u003eApprove\u003c/b\u003e and \u003cb\u003eRemove\u003c/b\u003e.\u003c/p\u003e\u003cp\u003e\u003csmall\u003eEmpty state: “Nothing is waiting. You're all caught up.”\u003c/small\u003e\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch3\u003eOn the live feed (42)\u003c/h3\u003e\u003cp\u003eEverything the public can see right now. Cards here only have \u003cb\u003eRemove\u003c/b\u003e. Approval can't be undone without deleting the item.\u003c/p\u003e\u003cp\u003e\u003csmall\u003eEmpty state: “No stickers on the live feed yet.”\u003c/small\u003e\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003ch3\u003eWhat a card shows\u003c/h3\u003e\u003cdl\u003e\u003cdt\u003eRound stickers\u003c/dt\u003e\u003cdd\u003eDrawn as a circle, exactly as they'll look on the feed, with or without a caption.\u003c/dd\u003e\u003cdt\u003eStory postcards\u003c/dt\u003e\u003cdd\u003eShown whole, with a scrollable box under them for the title, story and measurement, so you can read the words before approving.\u003c/dd\u003e\u003cdt\u003eTime stamp\u003c/dt\u003e\u003cdd\u003eThe date and time it was sent, in your browser's local format.\u003c/dd\u003e\u003cdt\u003eRed warning\u003c/dt\u003e\u003cdd\u003e“Already on the live feed. Remove this copy.” marks a duplicate picture in the waiting pile.\u003c/dd\u003e\u003c/dl\u003e\u003ch3\u003eWho can get here\u003c/h3\u003e\u003col class=\"flow\"\u003e\u003cli\u003e\u003cstrong\u003eSigned out\u003c/strong\u003e: sent to the sign-up tab of the login page, then brought back after signing in.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eSigned in, not an admin\u003c/strong\u003e: an “Admins only” notice explains that an admin has to grant the role.\u003c/li\u003e\u003cli\u003e\u003cstrong\u003eAdmin\u003c/strong\u003e: the \u003cb\u003eReview\u003c/b\u003e, \u003cb\u003eAccounts\u003c/b\u003e and \u003cb\u003eStats\u003c/b\u003e links appear in the header, and the page opens.\u003c/li\u003e\u003c/ol\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eA link at the top of the page switches straight to \u003ca href=\"#accounts\"\u003eAccounts\u003c/a\u003e.\u003c/p\u003e\u003c/aside\u003e\u003ch3\u003eActions here\u003c/h3\u003e\u003cul\u003e\u003cli\u003e\u003ca href=\"#approve-submission\"\u003eApprove a sticker for the live feed\u003c/a\u003e\u003c/li\u003e\u003cli\u003e\u003ca href=\"#remove-submission\"\u003eRemove a sticker from review or the feed\u003c/a\u003e\u003c/li\u003e\u003c/ul\u003e",
      "checks": [
        "As an admin, open /review and confirm both section headings show item counts.",
        "As a signed-in non-admin, open /review and confirm the Admins only notice appears."
      ],
      "sources": [
        "src/pages/Review.tsx",
        "src/lib/auth.tsx",
        "src/components/Layout.tsx"
      ]
    },
    {
      "goals": [
        "approve a sticker",
        "publish an upload to the live feed",
        "accept a pending submission",
        "let a sticker go live"
      ],
      "icon": "badge-check",
      "id": "approve-submission",
      "title": "Approve a sticker for the live feed",
      "summary": "Press Approve on a waiting card to publish it on the live feed.",
      "parent": "review-submissions",
      "keywords": [
        "Approve",
        "Waiting for approval",
        "Approved. It's on the live feed.",
        "publish",
        "accept",
        "go live",
        "Already on the live feed"
      ],
      "related": [
        "live-feed"
      ],
      "routes": [
        "/review"
      ],
      "content": "\u003ch2\u003eFrom waiting to live in one press\u003c/h2\u003e\u003cp\u003eOn \u003ca href=\"#review-submissions\"\u003eReview stickers\u003c/a\u003e, each card in \u003cb\u003eWaiting for approval\u003c/b\u003e has an \u003cb\u003eApprove\u003c/b\u003e button. There's no confirmation step. Approval happens as soon as you press it.\u003c/p\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003eBefore\u003c/summary\u003e\u003cp class=\"example\"\u003eWaiting for approval (2) · a round “Eid Mubarak” sticker sent at 14:05.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003ePress Approve\u003c/summary\u003e\u003cp\u003eBoth buttons on the card are disabled while the request runs, so a double press can't send it twice.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eAfter\u003c/summary\u003e\u003cp\u003eA toast says \u003cb\u003e“Approved. It's on the live feed.”\u003c/b\u003e The card moves to \u003cb\u003eOn the live feed\u003c/b\u003e, the waiting count drops to 1, and the public \u003ca href=\"#live-feed\"\u003eLive feed\u003c/a\u003e shows the sticker.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003ch3\u003eWhen Approve is greyed out\u003c/h3\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch4\u003eNormal card\u003c/h4\u003e\u003cp\u003e\u003cb\u003eApprove\u003c/b\u003e and \u003cb\u003eRemove\u003c/b\u003e are both active.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eDuplicate picture\u003c/h4\u003e\u003cp\u003eRed text says “Already on the live feed. Remove this copy.” \u003cb\u003eApprove\u003c/b\u003e stays disabled because the same picture can't appear on the feed twice. Your only choice is \u003ca href=\"#remove-submission\"\u003eRemove\u003c/a\u003e.\u003c/p\u003e\u003c/div\u003e\u003c/div\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eIf approving fails, an error toast appears and the buttons become active again so you can retry.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003e\u003csmall\u003eTo take something down after approving it, use \u003ca href=\"#remove-submission\"\u003eRemove\u003c/a\u003e in the live section. There's no “unapprove” that sends it back to waiting.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "Approve a waiting card and confirm it moves into On the live feed with the success toast.",
        "Confirm a card marked Already on the live feed has a disabled Approve button."
      ],
      "sources": [
        "src/pages/Review.tsx"
      ]
    },
    {
      "goals": [
        "remove a sticker",
        "delete an upload from the live feed",
        "reject a waiting submission",
        "take a sticker down",
        "remove a duplicate copy"
      ],
      "icon": "trash-2",
      "id": "remove-submission",
      "title": "Remove a sticker from review or the feed",
      "summary": "Remove permanently deletes a waiting or live sticker and its photo after you confirm.",
      "parent": "review-submissions",
      "keywords": [
        "Remove",
        "Removed for good.",
        "delete sticker",
        "reject",
        "take down",
        "On the live feed",
        "Waiting for approval",
        "can't be undone"
      ],
      "related": [
        "approve-submission"
      ],
      "routes": [
        "/review"
      ],
      "content": "\u003ch2\u003eRemove means gone\u003c/h2\u003e\u003cp\u003eEvery card on \u003ca href=\"#review-submissions\"\u003eReview stickers\u003c/a\u003e has a \u003cb\u003eRemove\u003c/b\u003e button, whether it's waiting or already live. Rejecting and taking down are the same action. Both delete the item for good.\u003c/p\u003e\u003col class=\"steps\"\u003e\u003cli\u003ePress \u003cb\u003eRemove\u003c/b\u003e on the card.\u003c/li\u003e\u003cli\u003eThe browser asks: \u003cem\u003e“Delete this sticker and its photo for good? This can't be undone.”\u003c/em\u003e\u003c/li\u003e\u003cli\u003eChoose OK to delete it or Cancel to leave everything unchanged.\u003c/li\u003e\u003cli\u003eA toast says \u003cb\u003e“Removed for good.”\u003c/b\u003e and the card disappears from its section.\u003c/li\u003e\u003c/ol\u003e\u003ctable\u003e\u003ccaption\u003eWhat happens next\u003c/caption\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eCard was in\u003c/th\u003e\u003cth\u003eResult\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eWaiting for approval\u003c/td\u003e\u003ctd\u003eIt never reaches the feed. The waiting count goes down by one.\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eOn the live feed\u003c/td\u003e\u003ctd\u003eIt disappears from the public \u003ca href=\"#live-feed\"\u003eLive feed\u003c/a\u003e. The live count goes down by one.\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eWaiting, marked “Already on the live feed”\u003c/td\u003e\u003ctd\u003eOnly this duplicate copy is deleted. The original stays live.\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eThe sticker and its photo are both deleted. To keep the picture without publishing it, you'd have to leave it waiting, but it then stays in the queue.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003e\u003csmall\u003eTo publish an item instead, see \u003ca href=\"#approve-submission\"\u003eApprove a sticker for the live feed\u003c/a\u003e.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "Press Remove, cancel the browser prompt and confirm the card stays.",
        "Remove a live card and confirm it disappears from both the live section and the public feed."
      ],
      "sources": [
        "src/pages/Review.tsx"
      ]
    },
    {
      "goals": [
        "see all user accounts",
        "look up a user's email",
        "check how many lollipops someone has",
        "see who is an admin"
      ],
      "icon": "users",
      "id": "accounts",
      "title": "Accounts",
      "summary": "The admin-only Accounts table lists every signed-up account with email, sign-up time, lollipops and role.",
      "parent": "",
      "keywords": [
        "Accounts",
        "Email",
        "Signed up",
        "Lollipops",
        "Role",
        "Admin",
        "users list",
        "Email not confirmed yet"
      ],
      "related": [
        "review-submissions"
      ],
      "routes": [
        "/accounts"
      ],
      "content": "\u003ch2\u003eEveryone who signed up\u003c/h2\u003e\u003cp\u003eAccounts is the admin's view of the people behind the stickers. It opens from the \u003cb\u003eAccounts\u003c/b\u003e header link, or from the link at the top of \u003ca href=\"#review-submissions\"\u003eReview stickers\u003c/a\u003e. The newest accounts come first.\u003c/p\u003e\u003ctable class=\"example\"\u003e\u003ccaption\u003eFictional example\u003c/caption\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eEmail\u003c/th\u003e\u003cth\u003eSigned up\u003c/th\u003e\u003cth\u003eLollipops\u003c/th\u003e\u003cth\u003eRole\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003enoura@example.com (you)\u003c/td\u003e\u003ctd\u003e02/03/2026, 10:14\u003c/td\u003e\u003ctd\u003e12\u003c/td\u003e\u003ctd\u003eAdmin\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003esara@example.com\u003cbr\u003e\u003csmall\u003esara.k@example.com\u003c/small\u003e\u003c/td\u003e\u003ctd\u003e18/12/2026, 21:40\u003c/td\u003e\u003ctd\u003e5\u003c/td\u003e\u003ctd\u003eMake admin · Delete account\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003e\u003csmall\u003eEmail not confirmed yet\u003c/small\u003e\u003c/td\u003e\u003ctd\u003e19/12/2026, 08:02\u003c/td\u003e\u003ctd\u003e0\u003c/td\u003e\u003ctd\u003eMake admin · Delete account\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003cdl\u003e\u003cdt\u003eEmail\u003c/dt\u003e\u003cdd\u003eThe main address, marked “(you)” on your own row. Any other addresses linked to the account appear smaller underneath. Accounts that haven't finished \u003ca href=\"#verify-email\"\u003eemail verification\u003c/a\u003e say “Email not confirmed yet”.\u003c/dd\u003e\u003cdt\u003eSigned up\u003c/dt\u003e\u003cdd\u003eThe date and time the account was created.\u003c/dd\u003e\u003cdt\u003eLollipops\u003c/dt\u003e\u003cdd\u003eThe account's current balance.\u003c/dd\u003e\u003cdt\u003eRole\u003c/dt\u003e\u003cdd\u003eAn \u003cb\u003eAdmin\u003c/b\u003e badge, plus the controls described below.\u003c/dd\u003e\u003c/dl\u003e\u003ch3\u003eBuilt-in safeguards\u003c/h3\u003e\u003cul\u003e\u003cli\u003eYour own row has no controls, so you can't remove your own admin role and the site always has at least one admin.\u003c/li\u003e\u003cli\u003eAdmins can't be deleted. Remove their admin role first.</li><li>Only admins can open this page. Signed-out visitors go to the sign-up page first, and anyone else sees “Admins only”.</li><li>An admin whose Google address is in the site's ADMIN_EMAILS setting can't be demoted here. Remove the address from that setting instead.\u003c/li\u003e\u003c/ul\u003e\u003cdiv class=\"grid\"\u003e\u003csection\u003e\u003ch4\u003e\u003ca href=\"#make-admin\"\u003eMake someone an admin\u003c/a\u003e\u003c/h4\u003e\u003cp\u003eGrant or remove the role.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch4\u003e\u003ca href=\"#delete-account\"\u003eDelete someone's account\u003c/a\u003e\u003c/h4\u003e\u003cp\u003eErase a non-admin user permanently.\u003c/p\u003e\u003c/section\u003e\u003csection\u003e\u003ch4\u003e\u003ca href=\"#show-more-accounts\"\u003eLoad more accounts\u003c/a\u003e\u003c/h4\u003e\u003cp\u003eShows 50 accounts at a time.\u003c/p\u003e\u003c/section\u003e\u003c/div\u003e\u003cp\u003e\u003csmall\u003eIf nobody has signed up, the page says “Nobody has signed up yet.”\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "As an admin, open /accounts and confirm your own row shows (you) with no Make admin or Delete account link.",
        "Confirm the table has Email, Signed up, Lollipops and Role columns.",
        "Signed in without the admin role, open /accounts and confirm it says Admins only and shows no accounts."
      ],
      "sources": [
        "src/pages/Accounts.tsx",
        "src/lib/auth.tsx",
        "src/components/Layout.tsx",
        "src/App.tsx",
        "src/pages/Review.tsx",
        "convex/admin.ts",
        "convex/users.ts"
      ],
      "codeLinks": [
        {
          "rule": "The Accounts page is wrapped in the admin check.",
          "source": "src/App.tsx",
          "match": "<RequireAdmin><Accounts /></RequireAdmin>"
        },
        {
          "rule": "Signed-out visitors go to the sign-up page first.",
          "source": "src/lib/auth.tsx",
          "match": "if (!isAuthenticated) {"
        },
        {
          "rule": "Signed-in people who aren't admins see Admins only.",
          "source": "src/lib/auth.tsx",
          "match": "if (!me?.isAdmin) {"
        },
        {
          "rule": "The backend refuses account requests from anyone who isn't an admin.",
          "source": "convex/users.ts",
          "match": "if (userId === null) throw new ConvexError(ADMINS_ONLY);"
        },
        {
          "rule": "Admin header links are hidden from everyone else.",
          "source": "src/components/Layout.tsx",
          "match": "if (!me?.isAdmin) return null;"
        },
        {
          "rule": "The Accounts header link opens the page.",
          "source": "src/components/Layout.tsx",
          "match": "{t.accountsTitle}</NavItem>"
        },
        {
          "rule": "Review stickers links to Accounts.",
          "source": "src/pages/Review.tsx",
          "match": "{t.accountsTitle}</Link>"
        },
        {
          "rule": "The newest accounts come first.",
          "source": "convex/admin.ts",
          "match": ".order(\"desc\")"
        },
        {
          "rule": "Accounts load 50 at a time.",
          "source": "src/pages/Accounts.tsx",
          "match": "const PAGE = 50;"
        },
        {
          "rule": "Show more loads the next page of accounts.",
          "source": "src/pages/Accounts.tsx",
          "match": "onClick={() => loadMore(PAGE)}"
        },
        {
          "rule": "Your own row is marked (you).",
          "source": "src/pages/Accounts.tsx",
          "match": "{a.isYou && <span"
        },
        {
          "rule": "Other linked addresses appear under the main one.",
          "source": "src/pages/Accounts.tsx",
          "match": "{a.otherEmails.length > 0 &&"
        },
        {
          "rule": "Accounts without a confirmed address say Email not confirmed yet.",
          "source": "src/pages/Accounts.tsx",
          "match": "{t.accUnconfirmed}</span>}"
        },
        {
          "rule": "Signed up shows the date and time the account was created.",
          "source": "src/pages/Accounts.tsx",
          "match": "{new Date(a.joinedAt).toLocaleString()}"
        },
        {
          "rule": "Lollipops shows the current balance, or 0 without a wallet.",
          "source": "convex/admin.ts",
          "match": "lollipops: wallet?.balance ?? 0,"
        },
        {
          "rule": "Admins have an Admin badge.",
          "source": "src/pages/Accounts.tsx",
          "match": "{isAdmin && <span"
        },
        {
          "rule": "Your own row has no role control.",
          "source": "src/pages/Accounts.tsx",
          "match": "{!isYou && ("
        },
        {
          "rule": "Other rows offer Make admin or Remove admin.",
          "source": "src/pages/Accounts.tsx",
          "match": "{isAdmin ? t.removeAdmin : t.makeAdmin}"
        },
        {
          "rule": "Delete account is hidden on your own row and on admin rows.",
          "source": "src/pages/Accounts.tsx",
          "match": "{!isYou && !isAdmin && ("
        },
        {
          "rule": "The backend stops you removing your own admin role.",
          "source": "convex/admin.ts",
          "match": "if (args.userId === me && !args.admin)"
        },
        {
          "rule": "An admin listed in ADMIN_EMAILS can't be demoted here.",
          "source": "convex/admin.ts",
          "match": "if (!args.admin && isListedAdminEmail(user.email)) {"
        },
        {
          "rule": "The backend refuses to delete an admin.",
          "source": "convex/admin.ts",
          "match": "if (isAdminUser(user)) throw new ConvexError("
        },
        {
          "rule": "Deleting an account removes the user permanently.",
          "source": "convex/admin.ts",
          "match": "await ctx.db.delete(user._id);"
        },
        {
          "rule": "An empty list says Nobody has signed up yet.",
          "source": "src/pages/Accounts.tsx",
          "match": "{t.noAccounts}"
        }
      ],
      "evidence": [
        "Observed in code: the rules on this page were traced to the listed source files and recorded in codeLinks. Each match is one line of text found once in its file.",
        "Not run: the Accounts page, its access checks and its backend refusals were read in source only."
      ]
    },
    {
      "goals": [
        "make someone an admin",
        "give a user admin rights",
        "promote a user",
        "remove admin from someone",
        "demote an admin"
      ],
      "icon": "shield",
      "id": "make-admin",
      "title": "Make someone an admin",
      "summary": "Make admin in another user's Role cell gives them admin access, and Remove admin takes it away.",
      "parent": "accounts",
      "keywords": [
        "Make admin",
        "Remove admin",
        "Admin",
        "Role",
        "They're an admin now.",
        "Admin role removed.",
        "promote",
        "demote",
        "permissions"
      ],
      "related": [
        "delete-account"
      ],
      "routes": [
        "/accounts"
      ],
      "content": "\u003ch2\u003eAdmin is a toggle on each row\u003c/h2\u003e\u003cp\u003eIn the \u003cb\u003eRole\u003c/b\u003e column of \u003ca href=\"#accounts\"\u003eAccounts\u003c/a\u003e, every row except yours has a single link that switches the role. It takes effect immediately, without a confirmation prompt.\u003c/p\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch4\u003eRegular user\u003c/h4\u003e\u003cp\u003eRole cell: \u003cb\u003eMake admin\u003c/b\u003e · Delete account\u003c/p\u003e\u003cp\u003ePress it → toast \u003cb\u003e“They're an admin now.”\u003c/b\u003e → an \u003cb\u003eAdmin\u003c/b\u003e badge appears and the link changes to \u003cb\u003eRemove admin\u003c/b\u003e.\u003c/p\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eAdmin\u003c/h4\u003e\u003cp\u003eRole cell: \u003cb\u003eAdmin\u003c/b\u003e badge · \u003cb\u003eRemove admin\u003c/b\u003e\u003c/p\u003e\u003cp\u003ePress it → toast \u003cb\u003e“Admin role removed.”\u003c/b\u003e → the badge disappears, and \u003cb\u003eMake admin\u003c/b\u003e and Delete account return.\u003c/p\u003e\u003c/div\u003e\u003c/div\u003e\u003ch3\u003eWhat the role unlocks\u003c/h3\u003e\u003cul\u003e\u003cli\u003eThe \u003cb\u003eReview\u003c/b\u003e, \u003cb\u003eAccounts\u003c/b\u003e and \u003cb\u003eStats\u003c/b\u003e links in the header.\u003c/li\u003e\u003cli\u003e\u003ca href=\"#approve-submission\"\u003eApproving\u003c/a\u003e and \u003ca href=\"#remove-submission\"\u003eremoving\u003c/a\u003e feed items.\u003c/li\u003e\u003cli\u003eGranting the role to others and \u003ca href=\"#delete-account\"\u003edeleting accounts\u003c/a\u003e.\u003c/li\u003e\u003cli\u003eTheir own visits stop counting in \u003ca href=\"#visit-stats\"\u003eVisit stats\u003c/a\u003e.\u003c/li\u003e\u003c/ul\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eYou can't change your own role. That's why the link is missing from your row. Another admin has to remove it for you.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003e\u003csmall\u003ePromoting someone also protects them from deletion. The Delete account link is hidden for admins.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "Press Make admin on another user and confirm the Admin badge appears and the link reads Remove admin.",
        "Confirm your own row has no Make admin or Remove admin link."
      ],
      "sources": [
        "src/pages/Accounts.tsx"
      ]
    },
    {
      "goals": [
        "delete a user's account",
        "remove someone from the site",
        "erase an account and its stickers",
        "get rid of a spam account"
      ],
      "icon": "trash-2",
      "id": "delete-account",
      "title": "Delete someone's account",
      "summary": "Delete account permanently erases another non-admin user, including their stickers and lollipops, after you confirm.",
      "parent": "accounts",
      "keywords": [
        "Delete account",
        "Account deleted.",
        "remove user",
        "ban",
        "erase account",
        "unconfirmed account",
        "can't be undone"
      ],
      "related": [
        "make-admin"
      ],
      "routes": [
        "/accounts"
      ],
      "content": "\u003ch2\u003eA permanent, wide-reaching delete\u003c/h2\u003e\u003cp\u003eThe red \u003cb\u003eDelete account\u003c/b\u003e link sits in the Role cell of \u003ca href=\"#accounts\"\u003eAccounts\u003c/a\u003e. It only appears on rows that are neither yours nor an admin's.\u003c/p\u003e\u003col class=\"steps\"\u003e\u003cli\u003ePress \u003cb\u003eDelete account\u003c/b\u003e on the row.\u003c/li\u003e\u003cli\u003eRead the browser prompt. It names the email, or says “this unconfirmed account” if no email has been confirmed.\u003c/li\u003e\u003cli\u003eChoose OK to delete. Cancel leaves everything unchanged.\u003c/li\u003e\u003cli\u003eA toast says \u003cb\u003e“Account deleted.”\u003c/b\u003e and the row disappears.\u003c/li\u003e\u003c/ol\u003e\u003ch3\u003eWhat goes, and what doesn't\u003c/h3\u003e\u003cdiv class=\"compare\"\u003e\u003cdiv\u003e\u003ch4\u003eDeleted\u003c/h4\u003e\u003cul\u003e\u003cli\u003eTheir sign-in, and they're signed out\u003c/li\u003e\u003cli\u003eTheir lollipop balance\u003c/li\u003e\u003cli\u003eEvery sticker they made, including any on the \u003ca href=\"#live-feed\"\u003eLive feed\u003c/a\u003e\u003c/li\u003e\u003c/ul\u003e\u003c/div\u003e\u003cdiv\u003e\u003ch4\u003eStill possible\u003c/h4\u003e\u003cul\u003e\u003cli\u003eThe same email can sign up again, as a brand-new account with no history\u003c/li\u003e\u003c/ul\u003e\u003c/div\u003e\u003c/div\u003e\u003caside class=\"callout\"\u003e\u003cp\u003eWant to delete an admin? First use \u003cb\u003eRemove admin\u003c/b\u003e on \u003ca href=\"#make-admin\"\u003etheir row\u003c/a\u003e. Then Delete account appears. You can never delete your own account from this table.\u003c/p\u003e\u003c/aside\u003e\u003cp\u003e\u003csmall\u003eTo remove a single sticker without deleting the person, use \u003ca href=\"#remove-submission\"\u003eRemove\u003c/a\u003e on Review stickers instead.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "Confirm Delete account is hidden on admin rows and on your own row.",
        "Delete a test account and confirm the row disappears and its live stickers leave the feed."
      ],
      "sources": [
        "src/pages/Accounts.tsx"
      ]
    },
    {
      "goals": [
        "load more accounts",
        "see older accounts",
        "show the next page of users",
        "find an older sign-up"
      ],
      "icon": "ellipsis",
      "id": "show-more-accounts",
      "title": "Load more accounts",
      "summary": "Show more loads the next 50 accounts at the bottom of the Accounts table.",
      "parent": "accounts",
      "keywords": [
        "Show more",
        "Showing the newest 50 accounts",
        "next page",
        "pagination",
        "older accounts",
        "load more"
      ],
      "related": [
        "accounts"
      ],
      "routes": [
        "/accounts"
      ],
      "content": "\u003ch2\u003e50 at a time, newest first\u003c/h2\u003e\u003cp\u003e\u003ca href=\"#accounts\"\u003eAccounts\u003c/a\u003e starts with the 50 most recent sign-ups. The line above the table tells you whether there are more.\u003c/p\u003e\u003cdiv class=\"sequence\"\u003e\u003cdetails\u003e\u003csummary\u003eFirst open\u003c/summary\u003e\u003cp\u003e“Showing the newest 50 accounts”, with a \u003cb\u003eShow more\u003c/b\u003e button under the table.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003ePress Show more\u003c/summary\u003e\u003cp\u003e“Loading...” appears while the next 50 are added below the existing rows. Rows you've already seen stay in place.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eEverything loaded\u003c/summary\u003e\u003cp\u003eThe line changes to a plain total, such as “87 accounts”, and \u003cb\u003eShow more\u003c/b\u003e disappears.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003cdl class=\"metrics\"\u003e\u003cdiv\u003e\u003cdt\u003ePage size\u003c/dt\u003e\u003cdd\u003e50\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eOrder\u003c/dt\u003e\u003cdd\u003eNewest first\u003c/dd\u003e\u003c/div\u003e\u003c/dl\u003e\u003cp\u003e\u003csmall\u003eThere's no search box. To find an older user, keep pressing Show more and use your browser's find-in-page.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "With more than 50 accounts, press Show more and confirm extra rows appear below the first 50.",
        "Confirm Show more disappears and the line shows a total once all accounts are loaded."
      ],
      "sources": [
        "src/pages/Accounts.tsx"
      ]
    },
    {
      "goals": [
        "see how many people visit the site",
        "check today's traffic",
        "view visit statistics",
        "see new visitors per day"
      ],
      "icon": "chart-column",
      "id": "visit-stats",
      "title": "Visit stats",
      "summary": "The admin-only Stats page counts site visits and different people for all time, today and the last 30 days.",
      "parent": "",
      "keywords": [
        "Stats",
        "Visits",
        "Different people",
        "All time",
        "Today",
        "Last 30 days",
        "New",
        "traffic",
        "analytics",
        "visitors"
      ],
      "related": [
        "accounts"
      ],
      "routes": [
        "/stats"
      ],
      "content": "\u003ch2\u003eHow busy 7erz is\u003c/h2\u003e\u003cp\u003eThe \u003cb\u003eStats\u003c/b\u003e header link (admins only) opens a privacy-light traffic view. Each browser counts as one person, nothing like an IP address is kept, and admins' own visits are left out.\u003c/p\u003e\u003cdl class=\"metrics\"\u003e\u003cdiv\u003e\u003cdt\u003eVisits · All time\u003c/dt\u003e\u003cdd\u003e12,480\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eDifferent people · All time\u003c/dt\u003e\u003cdd\u003e3,215\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eVisits · Today\u003c/dt\u003e\u003cdd\u003e146\u003c/dd\u003e\u003c/div\u003e\u003cdiv\u003e\u003cdt\u003eDifferent people · Today\u003c/dt\u003e\u003cdd\u003e98\u003c/dd\u003e\u003c/div\u003e\u003c/dl\u003e\u003cp\u003e\u003csmall\u003eFictional figures.\u003c/small\u003e\u003c/p\u003e\u003ch3\u003eWhat counts as a visit\u003c/h3\u003e\u003cp\u003eA visit is recorded once per browser tab session, after sign-in has loaded. Reloading the same tab doesn't add another visit. Opening the site in a new tab does.\u003c/p\u003e\u003ch3\u003eLast 30 days\u003c/h3\u003e\u003cp\u003eUnder the tiles, a bar chart covers the 30 Kuwait days ending today. Days without visits appear as gaps, and the tallest bar's value labels the dashed line. \u003ca href=\"#stats-day-details\"\u003ePoint at a bar\u003c/a\u003e to read its numbers.\u003c/p\u003e\u003ctable class=\"example\"\u003e\u003ccaption\u003eDaily table (fictional)\u003c/caption\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eDay\u003c/th\u003e\u003cth\u003eVisits\u003c/th\u003e\u003cth\u003eDifferent people\u003c/th\u003e\u003cth\u003eNew\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e\u003ctr\u003e\u003ctd\u003eSat, 19 Dec\u003c/td\u003e\u003ctd\u003e146\u003c/td\u003e\u003ctd\u003e98\u003c/td\u003e\u003ctd\u003e31\u003c/td\u003e\u003c/tr\u003e\u003ctr\u003e\u003ctd\u003eFri, 18 Dec\u003c/td\u003e\u003ctd\u003e210\u003c/td\u003e\u003ctd\u003e133\u003c/td\u003e\u003ctd\u003e44\u003c/td\u003e\u003c/tr\u003e\u003c/tbody\u003e\u003c/table\u003e\u003cp\u003e\u003cb\u003eNew\u003c/b\u003e counts browsers seen for the first time that day. In Arabic, numbers and dates use Kuwaiti Arabic formatting.\u003c/p\u003e\u003cp\u003e\u003csmall\u003eBefore anyone has visited, the section says “No visits recorded yet.”\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "As an admin, open /stats and confirm four tiles show visits and different people for All time and Today.",
        "Confirm the Last 30 days section shows both the bar chart and the Day/Visits/Different people/New table."
      ],
      "sources": [
        "src/pages/Stats.tsx",
        "src/lib/auth.tsx",
        "src/components/Layout.tsx"
      ]
    },
    {
      "goals": [
        "see one day's visits",
        "check a specific day on the chart",
        "read the numbers for a bar",
        "compare a day with today"
      ],
      "icon": "zoom-in",
      "id": "stats-day-details",
      "title": "See one day's visits on the chart",
      "summary": "Hover over or focus a bar in the 30-day chart to show that day's visits and people above it.",
      "parent": "visit-stats",
      "keywords": [
        "bar chart",
        "Last 30 days",
        "hover",
        "Visits",
        "Different people",
        "Today",
        "daily visits",
        "tooltip"
      ],
      "related": [
        "visit-stats"
      ],
      "routes": [
        "/stats"
      ],
      "content": "\u003ch2\u003eRead any bar\u003c/h2\u003e\u003cp\u003eThe line above the chart on \u003ca href=\"#visit-stats\"\u003eVisit stats\u003c/a\u003e always describes one day. By default it shows today.\u003c/p\u003e\u003cdiv class=\"tabs\"\u003e\u003cdetails\u003e\u003csummary\u003eMouse\u003c/summary\u003e\u003cp\u003eMove over a bar. It darkens, and the line reads, for example, \u003cb\u003eThu, 10 Dec\u003c/b\u003e · Visits: 87 · Different people: 61. Move the pointer off the chart to return to today.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eKeyboard\u003c/summary\u003e\u003cp\u003eTab into the chart. Each bar is a button, so focus moves day by day from oldest to newest. Leaving a bar returns the line to today.\u003c/p\u003e\u003c/details\u003e\u003cdetails\u003e\u003csummary\u003eScreen reader\u003c/summary\u003e\u003cp\u003eEach bar announces its full label, such as “Thu, 10 Dec: 87 Visits, 61 Different people”. The line above the chart is announced politely when it changes.\u003c/p\u003e\u003c/details\u003e\u003c/div\u003e\u003ch3\u003eReading the chart\u003c/h3\u003e\u003cul\u003e\u003cli\u003eThe left edge is 30 days ago, and the right edge is labelled \u003cb\u003eToday\u003c/b\u003e.\u003c/li\u003e\u003cli\u003eA dashed line marks the busiest day, with its visit count at the end.\u003c/li\u003e\u003cli\u003eDays with no visits have no bar but can still be hovered or focused.\u003c/li\u003e\u003c/ul\u003e\u003cp\u003e\u003csmall\u003eBars show visits. For new visitors, use the daily table below the chart.\u003c/small\u003e\u003c/p\u003e",
      "checks": [
        "Hover a bar and confirm the line above the chart switches to that day's date and counts.",
        "Move the pointer off the chart and confirm the line returns to today."
      ],
      "sources": [
        "src/pages/Stats.tsx"
      ]
    },
    {
      "status": "proposed",
      "request": "b02dcf9b-0c9a-4e88-b44b-096dac55a174",
      "goals": [
        "preview my site",
        "why can't I preview the site from the guide",
        "open the running site from a guide page",
        "see the real screen behind a topic",
        "fix a preview that won't start",
        "get past a browser debugging error"
      ],
      "icon": "monitor",
      "id": "preview-site",
      "title": "Preview the site (proposed)",
      "summary": "Proposed: show a working Preview button on the Overview and on every topic, explain why when a preview can't open, and tell a stopped site apart from a preview browser that can't connect.",
      "parent": "",
      "keywords": [
        "Preview this screen",
        "preview",
        "live preview",
        "run the site",
        "localhost",
        "dev server",
        "can't preview",
        "preview button missing",
        "preview won't start",
        "browser debugging",
        "debugger",
        "bun install",
        "proposal"
      ],
      "related": [
        "welcome-screen",
        "page-not-found",
        "creation-page",
        "log-in"
      ],
      "routes": [
        "/"
      ],
      "content": "<aside class=\"callout\"><p><strong>Proposed. This hasn't been built yet.</strong> This page records the request “why won't it let me preview my site?”, what's happening now and the options for fixing it. The 7erz site itself stays unchanged. Nothing will be built until you say <b>Build it</b>.</p></aside><h2>Why there's no preview on the Overview</h2><p>This guide has a <b>Preview this screen</b> button that opens the matching 7erz page in Cortex. It only appears when <strong>all three</strong> of these are true. The Overview fails the third one, so the button never appears there:</p><ol class=\"steps\"><li><strong>The guide is open inside Cortex.</strong> If you open the guide file straight from the folder, there's no preview at all.</li><li><strong>Cortex says the site is running.</strong> If it isn't, the button stays hidden and nothing explains why.</li><li><strong>The page names a screen.</strong> Each topic lists the address it covers, for example <i>/about</i>. The Overview doesn't list one, so it has nothing to open.</li></ol><h3>Where the button works today</h3><table><thead><tr><th>Guide page</th><th>Address it uses</th><th>What a preview shows</th></tr></thead><tbody><tr><td>Overview</td><td>None</td><td>No button</td></tr><tr><td><a href=\"#welcome-screen\">Welcome screen</a>, <a href=\"#about\">About 7erz</a>, <a href=\"#story-of-space\">Story of Space</a></td><td>A fixed address</td><td>The right screen</td></tr><tr><td><a href=\"#language-switch\">Switch between English and Arabic</a></td><td>None</td><td>No button</td></tr><tr><td><a href=\"#creation-page\">Your creation page</a></td><td><i>/sticker/:id</i></td><td>Likely “We couldn't find this sticker.”, because <i>:id</i> isn't a real sticker</td></tr><tr><td><a href=\"#page-not-found\">Page not found</a></td><td><i>/*</i></td><td>Likely the 404 page, which happens to be correct</td></tr><tr><td><a href=\"#generate-sticker\">Generate my sticker</a></td><td><i>/create</i></td><td>The sign-up page if you're signed out in the preview</td></tr><tr><td><a href=\"#review-submissions\">Review</a>, <a href=\"#accounts\">Accounts</a>, <a href=\"#visit-stats\">Stats</a></td><td>Admin addresses</td><td>Sign-up, or a not-allowed message for non-admins</td></tr></tbody></table><p><small>The last three columns describe expected results. They haven't been tried in a running preview.</small></p><details><summary>Is it the site, not the guide?</summary><p>The site code is ready to preview on this computer: the backend address it needs has been filled in. If it were missing, every page would only say <em>The backend isn't connected yet. Set VITE_CONVEX_URL and reload.</em></p><p>There are <strong>two different previews</strong> set up for this project, and only one shows the current site:</p><div class=\"compare\"><section><h3>web</h3><p>Starts the current 7erz site. It opens on port 5173 and covers every topic in this guide.</p></section><section><h3>site</h3><p>Shows the <strong>earlier static preview</strong> from the <i>site</i> folder on port 8090. It has older screens, so it can look out of date.</p></section></div><p>The public links on GitHub Pages and Netlify also show that earlier static preview. If a preview looks old, it is probably <b>site</b> or a public link, not <b>web</b>.</p></details><h2>When the preview won't start: “browser debugging”</h2><p>Added for the later request “preview won't start due to browser debugging”. Starting a preview takes three steps, and the error tells you which one stopped:</p><ol class=\"flow\"><li><strong>Start the site.</strong> Cortex runs the <b>web</b> preview, which starts 7erz on this computer at port 5173.</li><li><strong>Connect the preview browser.</strong> Cortex opens its own browser window and attaches a debugging connection so it can show and control the page.</li><li><strong>Load 7erz.</strong> The browser opens the site and the welcome screen appears.</li></ol><p>A “browser debugging” error comes from step 2. Nothing in 7erz or this guide turns browser debugging on or off, so changing the site can't fix that step by itself.</p><table><caption>What each failure looks like</caption><thead><tr><th>Stops at</th><th>Likely sign</th><th>Likely cause</th><th>Who can fix it</th></tr></thead><tbody><tr><td>1 · Site</td><td>The preview never gets an address, or the address shows nothing</td><td>Port 5173 is busy, or bun isn't available</td><td>You, on this computer</td></tr><tr><td>2 · Browser</td><td>A message about browser debugging or a debugger connection</td><td>Another preview or browser window still holds the debugging connection, or a security setting blocks it</td><td>Cortex (restart the preview or the app)</td></tr><tr><td>3 · Page</td><td>A blank page or an error about a missing package such as <i>@convex-dev/auth</i></td><td>Packages are out of date, so the site can't load. <strong>This is true in the project right now.</strong></td><td>You, by running <i>bun install</i> once</td></tr></tbody></table><aside class=\"callout\"><p><strong>Two problems may be stacked.</strong> Even after the browser connects, 7erz is still expected to stop at step 3 until <i>bun install</i> is run, because sign-in packages that every page uses are missing. Fixing the debugging connection alone probably won't show the site.</p></aside><details><summary>Things to try now, without changing 7erz</summary><ol class=\"steps\"><li>Stop any running preview in Cortex, close extra preview windows, then start <b>web</b> again.</li><li>If it still fails, quit and reopen Cortex so it can start a fresh preview browser.</li><li>In the project folder, run <i>bun install</i> once so the missing packages are restored.</li><li>Make sure nothing else is using port 5173, such as an older <i>bun run dev</i> in another terminal.</li></ol><p><small>None of these steps have been tried for this proposal. They are expected fixes, not observed results.</small></p></details><h2>Options</h2><div class=\"tabs\"><details><summary>A · Overview opens the welcome screen (recommended)</summary><p>The Overview gets <b>Preview this screen</b>, opening the <a href=\"#welcome-screen\">welcome screen</a> at <i>/</i>. This fixes the exact place you asked from.</p><p><strong>Changes:</strong> the guide reader only. <strong>Stays the same:</strong> the 7erz site, every topic and its link.</p></details><details><summary>B · Say why a preview can't open</summary><p>The button doesn't vanish when a preview isn't possible. A short note explains why instead, for example <em>Start the site in Cortex to preview it</em> or <em>This topic covers part of a page, so there's no separate screen to preview</em>.</p><p><strong>Changes:</strong> the guide reader only. <strong>Trade-off:</strong> a little more text on each page header.</p></details><details><summary>C · Fix addresses that need an example</summary><p>Addresses with a placeholder, such as <i>/sticker/:id</i>, <i>/upload/:template</i> and <i>/upload/postcard/:design</i>, either open a real example (for example the Sticker template or the Poster design) or fall back to the parent page. <i>/*</i> opens a made-up address that shows the 404 page.</p><p><strong>Open decision:</strong> sticker pages need a real sticker. You could choose a known sample, or those pages could open the live feed instead.</p></details><details><summary>E · Explain which step failed</summary><p>When a preview can't open, the guide's note names the step: <em>The site isn't running</em>, <em>The preview browser couldn't connect. Restart the preview in Cortex</em>, or <em>The site started but couldn't load. Run bun install</em>.</p><p><strong>Changes:</strong> the guide reader only. <strong>Limit:</strong> today Cortex only tells the guide whether a preview is available, not why it failed. Until Cortex shares the reason, the guide can only show the general checklist above. <strong>Stays the same:</strong> the 7erz site.</p></details><details><summary>F · Make the site start predictably</summary><p>Two small settings for the <b>web</b> preview: refuse to move off port 5173 when it's busy, so the failure is clear and the preview never looks at the wrong address, and listen only on this computer rather than the local network.</p><p><strong>Changes:</strong> <i>vite.config.ts</i>, which is part of 7erz, so it needs your <b>Build it</b>. <strong>Trade-off:</strong> testing on a phone over Wi-Fi would stop working until the network setting is turned back on. <strong>Doesn't fix:</strong> the browser debugging step or the missing packages.</p></details><details><summary>D · Publish the current site</summary><p>Switch GitHub Pages and Netlify from the earlier static preview to the current site. <strong>This is a separate decision</strong> because it changes what the public sees and needs the live backend. It is listed here only so it isn't confused with A to C, E and F and isn't part of this proposal.</p></details></div><h2>Edge cases to cover</h2><ul><li>Guide opened as a plain file, outside Cortex: no preview is possible. The note should say so instead of offering a button that does nothing.</li><li>The site stops while you're reading: the button should disappear or switch to the note without a reload.</li><li>Signed-out preview of an account page such as <i>/create</i>: you'll see sign-up first. The note should warn about this rather than treat it as a failure.</li><li>Admin pages for a non-admin preview session show a not-allowed message. That's expected.</li><li>Old addresses such as <i>/app/…</i> and <i>/index.html</i> redirect to the welcome screen. A preview should show where they land and not report an error.</li><li>Topics that are part of another page, such as the language switch: the button should open the parent page, or show the note from option B.</li><li>Arabic: a preview should keep the language last chosen in that preview window.</li><li>The wrong preview is running: if only the <b>site</b> preview (the earlier static version) is running, the button shouldn't send guide topics there, because those screens don't match.</li><li>Packages are out of date after pulling from GitHub: the current site can't start until <i>bun install</i> is run. The note should suggest this instead of failing silently.</li><li>Port 5173 is already busy: the current site may start on another port, and the preview may then fail to find it.</li><li>A fresh copy of the project from GitHub: the <b>site</b> preview relies on a helper file kept outside the project folder, so on another computer it won't start.</li><li>The preview browser can't attach its debugging connection: the site may be running fine, but nothing appears. The note should point to restarting the preview in Cortex, not to the site.</li><li>A previous preview window is still open or didn't close cleanly: a new preview may fail to connect until the old one is closed or Cortex is restarted.</li><li>Both problems at once: after the browser connects, the page may still fail because of missing packages. Each failure should be shown on its own, so fixing one doesn't look like it did nothing.</li><li>Starting the preview again after a failure shouldn't open a second copy of the site on another port.</li><li>If option F is built and port 5173 is busy, the site should refuse to start with a clear message instead of quietly moving to another port.</li></ul><h2>What you'll see when it's done</h2><div class=\"compare\"><section><h3>Now</h3><p>On the Overview there's no preview button and no reason given.</p></section><section><h3>After A + B + C</h3><p>On the Overview, <b>Preview this screen</b> opens the welcome screen. On pages that can't be previewed, a one-line reason appears.</p></section></div><h3>Open decisions</h3><ol><li>Which options to build: A only, or A + B + C (recommended).</li><li>For sticker pages: use a known sample sticker, or fall back to the live feed.</li><li>Option D stays out of scope unless you ask for it separately.</li><li>Browser debugging: first try the steps above and <i>bun install</i>, which change nothing in 7erz. Add E (guide only) if you want clearer messages. Add F only if you're happy to give up previewing on a phone over Wi-Fi.</li></ol>",
      "checks": [
        "Inside Cortex with the site running, the Overview shows Preview this screen and it opens the welcome screen at /.",
        "Inside Cortex with the site stopped, the Overview and About show a short reason instead of the button, and nothing is sent when clicked.",
        "Opening Guide/index.html directly from the folder shows the no-preview reason and no broken button.",
        "Your creation page never sends the literal address /sticker/:id; it opens the chosen sample or the live feed.",
        "Your library and Switch between English and Arabic open their parent screen or show the reason.",
        "Generate my sticker previewed while signed out lands on the sign-up page, and the note explains why.",
        "Keyboard: Tab reaches Preview this screen in the page header on the Overview, Enter opens it, and focus stays visible at phone and desktop widths.",
        "Stopping and restarting the site while the guide is open updates the button without reloading the guide.",
        "With only the 'site' launch preview (port 8090) running, guide topics don't offer Preview this screen, or they explain that the current site isn't running.",
        "No file under src/, convex/ or site/ changes; only the Guide files do.",
        "After bun install, node_modules contains @convex-dev/auth, @convex-dev/resend and @auth/core, convex is 1.51.2 or newer, and the web preview loads the welcome screen at / instead of a missing-package error.",
        "With a stale preview window closed and the web preview restarted in Cortex, the preview browser connects without a browser debugging error. If it still fails, the failure is reported to Cortex as a host issue, not a 7erz change.",
        "Starting the web preview twice after a failure leaves one dev server on port 5173, not a second copy on 5174.",
        "If option E is built: with the preview browser unable to connect, the note says the preview browser couldn't connect and suggests restarting the preview, and it never blames the site.",
        "If option F is built: with port 5173 already busy, bun run dev exits with a port-in-use message instead of starting on another port, and the site is no longer reachable from another device on the network."
      ],
      "evidence": [
        "Observed in code: Guide/guide.js previewEntry() returns early unless webPreview is true and the entry has a route starting with /. The Overview object is built from intro and overview only, with no routes, so the button never appears there.",
        "Observed in code: previewEntry() sends the first route as-is, so a placeholder such as /sticker/:id or /* would be passed through unchanged. The result in the app hasn't been tested.",
        "Observed in code: webPreview is set only by a studio:states message from the Cortex host. The guide can't start the site itself.",
        "Observed: .env.local defines a non-empty VITE_CONVEX_URL, so src/main.tsx should render the app rather than the backend isn't connected message. Not run.",
        "Observed: netlify.toml and .github/workflows/pages.yml publish site/ (the earlier static preview), not the Vite build in dist/.",
        "Observed: /create is wrapped in RequireAccount (redirects to /login?mode=signup&gate=1&next=…) and /review, /accounts, /stats in RequireAdmin (src/App.tsx, src/lib/auth.tsx).",
        "Not checked: whether Cortex has the dev server running in this session, and whether Vite moved off port 5173 because the port was busy (strictPort isn't set). Nothing was run for this proposal.",
        "Rechecked after pulling main at ecd4e96 (was 840cd43): Guide/guide.js preview logic, src/main.tsx, src/App.tsx, package.json, vite.config.ts, netlify.toml and pages.yml are unchanged in the parts cited here. VITE_CONVEX_URL is still set.",
        "Observed: .claude/launch.json defines two previews. 'web' runs bun run dev on port 5173 (current React site). 'site' runs ../.claude/serve.ps1 with -Root site on port 8090 (earlier static preview). This may be why a preview looked backdated. Not run.",
        "Observed: ../.claude/serve.ps1 is in the parent folder (outside the repository), so it isn't on GitHub and a fresh clone can't start the 'site' preview.",
        "Not checked: which launch configuration Cortex uses for the Guide's webPreview flag.",
        "Observed (likely cause of the failed 'web' preview): node_modules has no @convex-dev/auth, @convex-dev/resend or @auth/core, although package.json and bun.lock list them, and convex is installed at 1.51.1 while ^1.51.2 is required. src/main.tsx, Layout.tsx, Login.tsx, AuthLinks.tsx and GoogleSignIn.tsx import @convex-dev/auth, so Vite can't resolve the import and the site doesn't load. The fix is running bun install in the project folder; no code change. Not run or verified.",
        "Follow-up request 1cc1d4d2 (“preview won't start due to browser debugging”), observed in code: no file in the repository enables, configures or mentions browser debugging (searched for debug, inspect, remote-debugging, chrome, devtools and 9222 outside node_modules, dist and .git). The 'web' launch configuration only runs bun run dev on port 5173, so the debugging connection is made by the Cortex preview browser, outside the project.",
        "Rechecked for request 1cc1d4d2: node_modules still has no @convex-dev/auth, @convex-dev/resend or @auth/core, and convex is still 1.51.1. vite.config.ts still sets server { host: true, port: 5173 } without strictPort, and .claude/launch.json is unchanged. Even once the browser connects, the site is expected to fail on the missing auth import. Not run.",
        "Not checked: the exact browser debugging error text, which browser engine Cortex uses for previews, and whether a stale preview process or a security policy is holding the debugging connection. Nothing was run for this request."
      ],
      "sources": [
        "Guide/guide.js",
        ".claude/launch.json",
        "src/main.tsx",
        "src/App.tsx",
        "src/lib/auth.tsx",
        "vite.config.ts",
        "package.json",
        "netlify.toml",
        ".github/workflows/pages.yml"
      ]
    }
  ],
  "id": "67198d9f59b61cf1ad03f956d7e307cfd83372d625181ade",
  "icon": "data:image/png;base64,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",
  "inventory": {
    "features": [
      {
        "outcome": "In the Accounts table, the Delete account link permanently deletes another non-admin account after you confirm. It is admin-only and hidden for admins and for your own account.",
        "source": "src/pages/Accounts.tsx",
        "target": "delete-account"
      },
      {
        "outcome": "The Remove button on Review cards deletes a waiting or already-live item for good after you confirm. Waiting items whose picture is already live can only be removed.",
        "source": "src/pages/Review.tsx",
        "target": "remove-submission"
      },
      {
        "outcome": "On your own creation's result page, Save to library saves it privately and then shows as saved and disabled.",
        "source": "src/pages/Result.tsx",
        "target": "save-to-library"
      },
      {
        "outcome": "On a story postcard's result page, Save to my phone draws the whole card as a PNG and saves it to the device for free.",
        "source": "src/pages/Result.tsx",
        "target": "save-story-postcard"
      },
      {
        "outcome": "When a template is locked on the details page, Unlock for spends lollipops to unlock it, or opens the Get lollipops dialog if the balance is too low.",
        "source": "src/pages/Create.tsx",
        "target": "unlock-template"
      },
      {
        "outcome": "The What are you making? dropdown on the details page switches the product type, such as size or format, before generating. After starting from a design, it only lists postcard types.",
        "source": "src/pages/Create.tsx",
        "target": "choose-product-type"
      },
      {
        "outcome": "In the postcard design editor, a checkbox for each uploaded picture turns AI restyling in the design's style on or off. Try another version regenerates the result, and Use the design's restores the original picture.",
        "source": "src/pages/DesignEditor.tsx",
        "target": "restyle-design-pictures"
      },
      {
        "outcome": "The header's EN/ع toggle switches the interface between English and Arabic without changing the page.",
        "source": "src/components/Layout.tsx",
        "target": "language-switch"
      },
      {
        "outcome": "When signed in, the header's Log out button signs you out and shows a confirmation toast.",
        "source": "src/components/Layout.tsx",
        "target": "log-out"
      },
      {
        "outcome": "The reset-password link page shows a Set a new password form that saves a new password and then offers a link to start making.",
        "source": "src/pages/AuthLinks.tsx",
        "target": "set-new-password"
      },
      {
        "outcome": "The email verification link page confirms a new account's email and then sends the user to the templates.",
        "source": "src/pages/AuthLinks.tsx",
        "target": "verify-email"
      },
      {
        "outcome": "The login and sign-up tabs include Continue with Google as an alternative to signing in with email and password.",
        "source": "src/pages/Login.tsx",
        "target": "google-sign-in"
      },
      {
        "outcome": "Signed-out visitors who tap a template card get a sign-up prompt. Signed-in users without enough lollipops get the lollipop purchase dialog instead.",
        "source": "src/pages/Upload.tsx",
        "target": "template-access"
      },
      {
        "outcome": "The Story page links out to the external shop with Shop now and to the story postcard maker with Upload your story card.",
        "source": "src/pages/Story.tsx",
        "target": "story-of-space"
      },
      {
        "outcome": "Hovering over or focusing a bar in the Stats 30-day chart shows that day's visits and people above the chart.",
        "source": "src/pages/Stats.tsx",
        "target": "stats-day-details"
      },
      {
        "outcome": "Show more loads the next page of accounts in the admin Accounts list.",
        "source": "src/pages/Accounts.tsx",
        "target": "show-more-accounts"
      }
    ],
    "stacks": [
      "convex",
      "react",
      "react-router",
      "vite",
      "web"
    ],
    "routes": [
      "/",
      "/*",
      "/about",
      "/accounts",
      "/app/*",
      "/confirm-email",
      "/create",
      "/feed",
      "/index.html",
      "/login",
      "/print/:id",
      "/reset-password",
      "/review",
      "/stats",
      "/sticker/:id",
      "/story",
      "/upload",
      "/upload/:template",
      "/upload/greeting",
      "/upload/postcard/:design",
      "/upload/story",
      "/verify-email"
    ]
  },
  "targets": [
    "web"
  ],
  "verification": {
    "Web": [
      "Follow the main route from a fresh browser session and after a reload.",
      "Check keyboard navigation, focus order and errors at narrow and wide widths.",
      "Exercise a failed request and retry without duplicating the action."
    ]
  },
  "tasks": [
    {
      "query": "turn my photo into a sticker",
      "outcome": "On the create details page after uploading a photo, the Generate my sticker button uploads the cropped and styled image and opens the new sticker's result page. Choosing the photo earlier only prepares the draft.",
      "source": "src/pages/Create.tsx",
      "target": "generate-sticker"
    },
    {
      "query": "add photos and describe the situation",
      "outcome": "On a template's page, drop or pick up to the allowed number of pictures, remove any of them, add the story behind them, then press Continue to go to the details step. Nothing is generated on this page.",
      "source": "src/pages/Upload.tsx",
      "target": "add-template-photos"
    },
    {
      "query": "order printed copies",
      "outcome": "On the Print your sticker page, set the quantity and paper type, enter a name and +965 phone number, then press Place order to see Order received with an order number and the total in KD.",
      "source": "src/pages/Print.tsx",
      "target": "order-prints"
    },
    {
      "query": "buy more lollipops",
      "outcome": "Tap the lollipop balance pill in the header to open the Get lollipops dialog, then press Buy next to a pack to add it to your balance.",
      "source": "src/components/Lollipops.tsx",
      "target": "lollipops"
    },
    {
      "query": "publish my finished creation publicly",
      "outcome": "On your own creation's result page, press Send to live feed to submit it for moderator approval. This is separate from Save to library, which keeps it private.",
      "source": "src/pages/Result.tsx",
      "target": "send-to-live-feed"
    },
    {
      "query": "share an existing sticker file from my phone",
      "outcome": "From the feed's Upload your sticker dialog, pick Upload from your phone to send a finished image for review, or choose one from your library. This is not the Create flow that makes a new sticker.",
      "source": "src/components/ShareToFeed.tsx",
      "target": "share-to-feed"
    },
    {
      "query": "download digital greeting card image",
      "outcome": "On a digital greeting card's result page, Send or save the card pays the one-time lollipop cost and saves the finished card image to the device.",
      "source": "src/pages/Result.tsx",
      "target": "send-greeting-card"
    },
    {
      "query": "greeting card with name and font",
      "outcome": "The digital greeting maker lets you choose a design, a greeting or none, a recipient name and a font, previews the card in the browser, and then makes it.",
      "source": "src/pages/GreetingMaker.tsx",
      "target": "make-greeting-card"
    },
    {
      "query": "story postcard with measurements",
      "outcome": "The story postcard maker lets you pick a vertical or horizontal layout, add a photo that is turned into a sketch, write a title and story, enter dimensions or select Don't include dimensions, and then upload it.",
      "source": "src/pages/StoryMaker.tsx",
      "target": "make-story-postcard"
    },
    {
      "query": "edit a ready-made postcard design",
      "outcome": "On a postcard design's page, swap in your own picture or logo and words for each spot, then press Continue to go to the details step.",
      "source": "src/pages/DesignEditor.tsx",
      "target": "edit-postcard-design"
    },
    {
      "query": "approve pending uploads",
      "outcome": "On the admin-only Review stickers page, press Approve on an item in the Waiting list to put it on the live feed.",
      "source": "src/pages/Review.tsx",
      "target": "approve-submission"
    },
    {
      "query": "give another user admin rights",
      "outcome": "On the admin-only Accounts table, use Make admin in another user's Role cell to promote them. The same control shows Remove admin for users who already have the role.",
      "source": "src/pages/Accounts.tsx",
      "target": "make-admin"
    },
    {
      "query": "how many visitors today",
      "outcome": "The admin-only Stats page shows visits and unique people for all time and today, plus a 30-day chart and a daily table.",
      "source": "src/pages/Stats.tsx",
      "target": "visit-stats"
    },
    {
      "query": "forgot password email link",
      "outcome": "On the login page, Forgot your password? switches the form so you can enter your email and press Send reset link.",
      "source": "src/pages/Login.tsx",
      "target": "forgot-password"
    },
    {
      "query": "see all stickers I've made",
      "outcome": "The Your library section on the live feed page shows each of your saved creations, and each one links to its result page.",
      "source": "src/pages/Home.tsx",
      "target": "your-library"
    }
  ],
  "version": 3
};
