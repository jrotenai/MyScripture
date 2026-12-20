# Timeline, manuscripts, textual variants. Editorial (AI-drafted, awaiting review).
# Years: negative = BCE. s/e = start/end of range. kind: event | ruler | empire | text | archaeology | manuscript | culture
# status: established (well dated), approximate, traditional (date from the Bible's internal chronology or tradition),
#         debated (scholars disagree substantially)
TL = []
def e(s, e_, title, kind, status, note, refs=(), src=""):
    TL.append(dict(s=s, e=e_, title=title, kind=kind, status=status, note=note, refs=list(refs), src=src))

# --- Narrative / event dates (when things happened, as far as can be judged)
e(-2000,-1500,"Ancestral narratives (Abraham, Isaac, Jacob)","event","traditional",
  "The Bible's internal chronology places the patriarchs in the early 2nd millennium BCE. There is no direct archaeological evidence for these individuals; many scholars regard the stories as traditions shaped much later.",["GEN.12.1"],"")
e(-1450,-1200,"Exodus from Egypt","event","debated",
  "1 Kings 6:1 implies a 15th-century date; many who accept a historical exodus prefer the 13th century (Ramesses II); many critical scholars see a smaller event or a collective memory behind the story. Egyptian sources do not mention it.",["EXO.12.37","1KI.6.1"],"")
e(-1208,-1208,"Merneptah Stele mentions 'Israel'","archaeology","established",
  "An Egyptian victory inscription of Pharaoh Merneptah names 'Israel' as a people in Canaan. It is the earliest known mention of Israel outside the Bible. Discovered at Thebes in 1896.",[],"Egyptian Museum, Cairo")
e(-1200,-1025,"Period of the Judges / Iron Age I settlement","event","approximate",
  "Archaeology shows many new small highland villages in Canaan in this period, often linked with early Israel.",["JDG.2.16"],"")
e(-1010,-970,"Reign of David","ruler","debated",
  "Conventional dating from biblical chronology. The scale of David's kingdom is debated; the Tel Dan Stele (9th c. BCE) refers to the 'house of David'.",["2SA.5.4"],"")
e(-970,-931,"Reign of Solomon; first temple built","ruler","debated","Conventional dating; archaeological evidence for the extent of Solomon's building is debated.",["1KI.6.1"],"")
e(-931,-931,"Kingdom divides into Israel (north) and Judah (south)","event","approximate","Dates for the kings depend on synchronisms with Assyrian records; scholars differ by a few years.",["1KI.12.19"],"")
e(-853,-853,"Assyrian records name Ahab at the Battle of Qarqar","archaeology","established","Shalmaneser III's Kurkh Monolith lists 'Ahab the Israelite' with 2,000 chariots.",[],"Kurkh Monolith, British Museum")
e(-840,-840,"Mesha Stele (Moabite Stone)","archaeology","established",
  "King Mesha of Moab describes throwing off Israelite rule and mentions Omri and Yahweh. Discovered 1868.",["2KI.3.4"],"Louvre")
e(-841,-841,"Jehu pays tribute to Shalmaneser III","archaeology","established","The Black Obelisk shows Jehu (or his envoy) bowing before the Assyrian king.",["2KI.9.2"],"Black Obelisk, British Museum")
e(-850,-800,"Tel Dan Stele mentions the 'house of David'","archaeology","approximate","An Aramaic inscription, found 1993–94, referring to a king of the 'house of David'. Most scholars accept the reading.",[],"Israel Museum")
e(-745,-727,"Tiglath-pileser III of Assyria","ruler","established","Assyria expands into the Levant; Israel and Judah become vassals.",["2KI.15.29"],"")
e(-722,-720,"Fall of Samaria; end of the northern kingdom","event","established","Assyria (Shalmaneser V and Sargon II) captures Samaria and deports much of the population.",["2KI.17.6"],"Assyrian royal inscriptions")
e(-701,-701,"Sennacherib's campaign against Judah","event","established","Lachish destroyed; Jerusalem besieged but not taken. Sennacherib's prism says he shut Hezekiah up 'like a bird in a cage'.",["2KI.18.13","ISA.36.1"],"Taylor/Chicago Prisms; Lachish reliefs")
e(-700,-700,"Siloam Tunnel inscription","archaeology","approximate","A Hebrew inscription describing the cutting of a water tunnel, often linked with Hezekiah's tunnel (2 Kings 20:20). Found 1880.",["2KI.20.20"],"Istanbul Archaeology Museums")
e(-622,-622,"Josiah's reform; 'book of the law' found","event","approximate","Many scholars connect this book with an early form of Deuteronomy.",["2KI.22.8"],"")
e(-650,-587,"Ketef Hinnom silver amulets","archaeology","debated","Tiny silver scrolls with a form of the priestly blessing (Numbers 6:24–26), the oldest known texts paralleling biblical verses. Dated late 7th–early 6th c. BCE (some argue later). Found 1979.",["NUM.6.24"],"Israel Museum")
e(-605,-562,"Nebuchadnezzar II of Babylon","ruler","established","Defeats Egypt at Carchemish (605), takes Jerusalem (597) and destroys it (587/586).",["2KI.24.1","DAN.1.1"],"Babylonian Chronicles")
e(-597,-597,"First deportation to Babylon","event","established","The Babylonian Chronicle dates Jerusalem's capture to 2 Adar, Nebuchadnezzar's 7th year (16 March 597 BCE).",["2KI.24.12"],"Babylonian Chronicle ABC 5")
e(-588,-588,"Lachish letters","archaeology","established","Ostraca written during the Babylonian siege, including 'we are watching for the signals of Lachish… we cannot see Azekah' (compare Jeremiah 34:7). Found 1935.",["JER.34.7"],"British Museum / Israel Museum")
e(-587,-586,"Destruction of Jerusalem and the first temple","event","established","Scholars differ between 587 and 586 BCE.",["2KI.25.9","JER.52.13"],"")
e(-539,-539,"Cyrus the Great conquers Babylon","event","established","Babylon falls to Persia in October 539 BCE.",["EZR.1.1","DAN.5.30"],"Nabonidus Chronicle; Cyrus Cylinder")
e(-538,-515,"Return from exile; second temple completed (515)","event","approximate","Ezra 6:15 dates completion to Darius I's 6th year.",["EZR.6.15"],"")
e(-458,-430,"Ezra and Nehemiah in Jerusalem","event","debated","Nehemiah's arrival (445) is fairly secure; Ezra's date (458 or 398) is debated.",["NEH.2.1"],"Elephantine papyri provide context")
e(-336,-323,"Alexander the Great","ruler","established","Conquest of the Persian empire; Greek culture spreads across the Near East (Hellenism).",[],"")
e(-250,-100,"Septuagint translated","text","approximate","Greek translation of the Torah in Alexandria in the 3rd c. BCE (the Letter of Aristeas tells a legendary version); other books translated over the following century or more.",[],"")
e(-175,-164,"Antiochus IV Epiphanes","ruler","established","Seleucid king who outlawed Jewish practices and desecrated the temple in 167 BCE.",["1MA.1.54","DAN.11.31"],"1–2 Maccabees; Polybius")
e(-164,-164,"Rededication of the temple (origin of Hanukkah)","event","established","",["1MA.4.52"],"")
e(-63,-63,"Pompey takes Jerusalem; Roman control","event","established","",[],"Josephus, Antiquities 14")
e(-37,-4,"Herod the Great","ruler","established","Client king under Rome; rebuilt the temple. Most scholars date his death to 4 BCE, implying Jesus was born c. 6–4 BCE.",["MAT.2.1"],"Josephus")
e(-27,14,"Augustus, first Roman emperor","ruler","established","",["LUK.2.1"],"")
e(-6,-4,"Birth of Jesus","event","approximate","Before Herod's death (4 BCE). Luke's census under Quirinius (6 CE in Josephus) raises a well-known chronological problem.",["MAT.2.1","LUK.2.2"],"")
e(26,36,"Pontius Pilate, prefect of Judea","ruler","established","Confirmed by the 'Pilate Stone' found at Caesarea in 1961, and by Josephus, Philo and Tacitus.",["LUK.3.1"],"Pilate Stone, Israel Museum")
e(28,29,"Ministry of John the Baptist begins","event","approximate","Luke 3:1 dates it to the 15th year of Tiberius (c. 28–29 CE).",["LUK.3.1"],"")
e(30,33,"Crucifixion of Jesus","event","approximate","Most scholars date it to 30 or 33 CE. Also mentioned by Tacitus (Annals 15.44) and Josephus.",["MRK.15.25"],"Tacitus; Josephus")
e(33,36,"Conversion of Paul","event","approximate","",["ACT.9.3"],"")
e(49,49,"Claudius expels Jews from Rome","event","approximate","Suetonius mentions disturbances 'at the instigation of Chrestus'; compare Acts 18:2.",["ACT.18.2"],"Suetonius, Claudius 25")
e(51,52,"Gallio proconsul of Achaia","ruler","established","The Delphi (Gallio) inscription dates Gallio's term, anchoring Paul's stay in Corinth (Acts 18:12).",["ACT.18.12"],"Delphi inscription")
e(54,68,"Nero; persecution in Rome (64)","ruler","established","Tradition holds that Peter and Paul died in Rome under Nero.",[],"Tacitus, Annals 15.44")
e(66,73,"First Jewish revolt; temple destroyed (70)","event","established","Titus destroys Jerusalem and the temple in 70 CE; Masada falls c. 73/74.",["LUK.21.20"],"Josephus, Jewish War; Arch of Titus")
e(81,96,"Domitian","ruler","established","Revelation is often dated to his reign.",[],"")
e(132,135,"Bar Kokhba revolt","event","established","Second Jewish revolt against Rome.",[],"")

# --- Composition of texts (when the books were written) — derived from book metadata in the app.

# --- Manuscripts and discoveries
e(-250,68,"Dead Sea Scrolls copied","manuscript","approximate","Copied between roughly 250 BCE and 68 CE; discovered in caves near Qumran 1947–1956.",[],"")
e(125,175,"Papyrus 52 (Rylands)","manuscript","debated","A small fragment of John 18; often dated c. 125–175 CE, though some palaeographers allow a later date. Among the earliest New Testament fragments.",["JHN.18.31"],"John Rylands Library, Manchester")
e(175,225,"Papyri 66 and 75","manuscript","approximate","Extensive early copies of John (P66) and Luke–John (P75); P75 is very close to Codex Vaticanus.",[],"Bodmer collection; Vatican Library")
e(325,350,"Codex Vaticanus","manuscript","approximate","One of the oldest nearly complete Greek Bibles.",[],"Vatican Library")
e(330,360,"Codex Sinaiticus","manuscript","approximate","Greek Bible including the complete New Testament; found at St Catherine's Monastery, Sinai, in the 19th century.",[],"British Library, Leipzig, St Catherine's, St Petersburg")
e(382,405,"Jerome's Latin Vulgate","manuscript","established","Latin translation commissioned by Pope Damasus; became the Western church's standard Bible.",[],"")
e(400,450,"Codex Alexandrinus","manuscript","approximate","Greek Bible; also contains 1–2 Clement.",[],"British Library")
e(930,930,"Aleppo Codex","manuscript","approximate","Masoretic manuscript associated with Aaron ben Asher; about 40% was lost after 1947.",[],"Israel Museum")
e(1008,1009,"Leningrad Codex","manuscript","established","The oldest complete manuscript of the Hebrew Bible; the basis of modern critical editions (BHS, BHQ).",[],"National Library of Russia")
e(1516,1516,"Erasmus's printed Greek New Testament","culture","established","The basis of the later 'Textus Receptus' used by the King James Version.",[],"")
e(1947,1956,"Discovery of the Dead Sea Scrolls","archaeology","established","About 900 manuscripts, including at least parts of every Hebrew Bible book except Esther.",[],"")

MSS = [
 dict(id="dss", name="Dead Sea Scrolls", date="c. 250 BCE – 68 CE (copied); discovered 1947–1956",
  what="About 900 manuscripts from eleven caves near Qumran and other Judean desert sites, in Hebrew, Aramaic and Greek. Roughly a quarter are biblical books, including the Great Isaiah Scroll (1QIsaᵃ), complete except for small gaps.",
  why="They are about a thousand years older than the previous oldest Hebrew manuscripts. They show that the consonantal text of many books (e.g. Isaiah) was copied with great care, and also that several forms of some books circulated (e.g. a shorter Jeremiah matching the Septuagint).",
  evidence="Physical manuscripts dated by palaeography and radiocarbon testing.",
  interp="Who produced the scrolls (often identified with the Essenes) is debated.",
  refs=["ISA.53.11","DEU.32.8","1SA.11.1"]),
 dict(id="lxx", name="Septuagint (LXX)", date="Torah c. 3rd c. BCE; other books over the next century or more",
  what="The ancient Greek translation of the Hebrew Scriptures, plus books written or preserved in Greek (the deuterocanonical books). The name ('seventy') comes from the legend in the Letter of Aristeas.",
  why="It was the Bible of Greek-speaking Jews and of most early Christians; New Testament authors often quote it. In places it reflects a Hebrew text different from the later Masoretic Text.",
  evidence="Major witnesses include Codex Vaticanus, Sinaiticus and Alexandrinus, and earlier papyri and Qumran fragments.",
  interp="Christian churches differ on its authority. Orthodox churches treat it as their Old Testament text.",
  refs=["ISA.7.14","AMO.9.11","PSA.40.6"]),
 dict(id="mt", name="Masoretic Text (MT)", date="Consonantal text fixed by c. 1st–2nd c. CE; vowel and accent marks added c. 7th–10th c. CE",
  what="The authoritative Hebrew text of rabbinic Judaism, with vowel points, accents and marginal notes (masorah) added by scribes called Masoretes, especially in Tiberias.",
  why="It is the basis of almost all modern translations of the Old Testament, including the NRSVue, which also consults the Dead Sea Scrolls and the Septuagint.",
  evidence="Aleppo Codex (c. 930 CE) and Leningrad Codex (1008/1009 CE).",
  interp="",
  refs=["GEN.1.1"]),
 dict(id="sinaiticus", name="Codex Sinaiticus (א)", date="c. 330–360 CE",
  what="A Greek Bible written on parchment, containing much of the Septuagint and the complete New Testament, plus the Epistle of Barnabas and part of the Shepherd of Hermas.",
  why="The oldest complete New Testament manuscript. Its text, with Vaticanus, underlies modern critical editions.",
  evidence="Pages held in London, Leipzig, Sinai and St Petersburg; fully digitised online.",
  interp="",
  refs=["MRK.16.8","JHN.7.53"]),
 dict(id="vaticanus", name="Codex Vaticanus (B)", date="c. 325–350 CE",
  what="One of the oldest nearly complete Greek Bibles. It lacks the end of the New Testament (from Hebrews 9:14 on, plus the Pastoral Epistles, Philemon and Revelation).",
  why="Highly valued by textual critics for the quality of its text.",
  evidence="Vatican Library.",
  interp="",
  refs=["MRK.16.8"]),
 dict(id="variants", name="Textual variants", date="Throughout transmission",
  what="Differences between manuscripts, from spelling changes to added or missing verses. Most are minor; a small number affect meaning.",
  why="Textual criticism compares manuscripts to reconstruct the earliest recoverable text. Modern translations mark significant variants in footnotes.",
  evidence="Over 5,000 Greek New Testament manuscripts and fragments; many Hebrew, Greek, Latin, Syriac and Coptic witnesses for the Old Testament.",
  interp="Most variants do not affect any core doctrine; a few (e.g. Mark 16:9–20; John 7:53–8:11) concern whole passages.",
  refs=["1JN.5.7","MRK.16.9","JHN.7.53"]),
 dict(id="translation", name="Translation differences", date="",
  what="Translations differ because of underlying text, philosophy (formal vs. dynamic equivalence) and interpretation.",
  why="Comparing translations helps readers see where meaning is uncertain. The World English Bible, used in this app, follows the Majority Text for the New Testament, so it includes some readings that the NRSVue relegates to footnotes.",
  evidence="",
  interp="",
  refs=["ISA.7.14","ROM.3.25"]),
 dict(id="canon", name="Canon development", date="c. 5th c. BCE – 4th c. CE and later",
  what="The process by which communities recognised which books were authoritative Scripture.",
  why="The Torah was authoritative by the Persian period; the Prophets by the 2nd c. BCE; the Writings were settled later. Christian lists of the New Testament 27 books first appear in Athanasius's Festal Letter of 367 CE. The status of the deuterocanonical books was settled differently by different churches (e.g. the Council of Trent, 1546).",
  evidence="Ancient lists (Josephus, Melito, the Muratorian Fragment, Athanasius), manuscript contents and citations by early writers.",
  interp="Traditions understand canon formation differently, as recognition of inspired books, as community decision, or both.",
  refs=["LUK.24.44"]),
]

# Notable textual variants, attached to passages (shown in the study panel)
VAR = [
 dict(ref="MRK.16.9", end="MRK.16.20", title="The longer ending of Mark",
  note="The two oldest complete manuscripts (Sinaiticus and Vaticanus) end Mark at 16:8. Most later manuscripts include verses 9–20; others have a shorter ending. Most scholars regard 16:9–20 as a later addition, which is why the NRSVue sets it apart.",
  src="B. M. Metzger, A Textual Commentary on the Greek New Testament (2nd ed., 1994)"),
 dict(ref="JHN.7.53", end="JHN.8.11", title="The woman caught in adultery",
  note="Absent from the earliest manuscripts (including P66, P75, Sinaiticus and Vaticanus) and appearing in different places in later ones (after John 7:36, 7:44, 21:25, or Luke 21:38). Widely regarded as an early tradition added to John later; many translations bracket it.",
  src="Metzger, Textual Commentary"),
 dict(ref="1JN.5.7", end="1JN.5.8", title="The Comma Johanneum",
  note="The words about 'the Father, the Word and the Holy Spirit' in heaven appear in no Greek manuscript before the late medieval period (only a handful of late manuscripts have them, some in the margin). They arose in the Latin tradition (first clearly cited around the 4th–5th century) and are absent from the earliest Latin manuscripts. Erasmus added them in his third edition (1522); they entered the Textus Receptus and the KJV. Modern critical editions omit them. The original-language panel for this verse marks the words found only in the Textus Receptus.",
  src="Metzger, Textual Commentary; STEPBible TAGNT edition data"),
 dict(ref="LUK.22.43", end="LUK.22.44", title="Jesus' sweat like drops of blood",
  note="Missing from several early and important manuscripts (including P75 and Vaticanus) but present in others (including Sinaiticus' original hand). Scholars are divided on whether it was added or removed.",
  src="Metzger, Textual Commentary"),
 dict(ref="ACT.8.37", end="ACT.8.37", title="The Ethiopian's confession",
  note="This verse is absent from the earliest manuscripts and most later Greek ones; it is found in some Western witnesses and the Textus Receptus. Most modern translations put it in a footnote.",
  src="Metzger, Textual Commentary"),
 dict(ref="MAT.6.13", end="MAT.6.13", title="Doxology of the Lord's Prayer",
  note="'For yours is the kingdom, the power, and the glory forever. Amen.' is absent from the earliest manuscripts of Matthew; a similar doxology appears in the Didache (c. 100 CE). Widely used liturgically.",
  src="Metzger, Textual Commentary"),
 dict(ref="JHN.5.4", end="JHN.5.4", title="The angel stirring the water",
  note="Absent from the earliest manuscripts; most modern editions omit verse 4 (and the end of verse 3).",
  src="Metzger, Textual Commentary"),
 dict(ref="MRK.1.1", end="MRK.1.1", title="'Son of God' in Mark's opening",
  note="The words 'the Son of God' are absent from a few important manuscripts (including Sinaiticus' original hand). Scholars debate whether they were added or accidentally omitted.",
  src="Metzger, Textual Commentary"),
 dict(ref="DEU.32.8", end="DEU.32.8", title="'Sons of Israel' or 'sons of God'",
  note="The Masoretic Text reads 'according to the number of the children of Israel'. A Dead Sea Scroll (4QDeutʲ) reads 'sons of God', and the Septuagint 'angels of God'. Many scholars think 'sons of God' is earlier; the NRSVue follows it.",
  src="E. Tov, Textual Criticism of the Hebrew Bible (3rd ed., 2012)"),
 dict(ref="1SA.11.1", end="1SA.11.1", title="Nahash's oppression (4QSamᵃ)",
  note="A Dead Sea Scroll of Samuel contains an extra paragraph before 11:1 explaining that Nahash the Ammonite had been gouging out the right eyes of Israelites. Josephus knew this material. The NRSV and NRSVue include it.",
  src="Tov, Textual Criticism; E. Ulrich, The Biblical Qumran Scrolls (2010)"),
 dict(ref="ISA.53.11", end="ISA.53.11", title="'He shall see light'",
  note="The Masoretic Text reads 'he shall see (the fruit) of the travail of his soul'. The Great Isaiah Scroll (1QIsaᵃ), another Qumran copy and the Septuagint add 'light', so the line reads 'he shall see light'.",
  src="Ulrich, The Biblical Qumran Scrolls"),
 dict(ref="PSA.22.16", end="PSA.22.16", title="'They pierced' or 'like a lion'",
  note="Most Masoretic manuscripts read 'like a lion (ka'ari) my hands and feet'; the Septuagint reads 'they dug/pierced'. A related Hebrew form appears in a Judean Desert manuscript (5/6HevPs). The reading is debated, and translations differ.",
  src="Tov, Textual Criticism"),
 dict(ref="PSA.145.13", end="PSA.145.13", title="The missing 'nun' line",
  note="Psalm 145 is an acrostic, but the Masoretic Text lacks the line beginning with nun. A Qumran psalms scroll (11QPsᵃ) and the Septuagint include it, reading 'God is faithful in his words, and gracious in all his deeds.'",
  src="Ulrich, The Biblical Qumran Scrolls"),
 dict(ref="GEN.4.8", end="GEN.4.8", title="What Cain said to Abel",
  note="The Masoretic Text says 'Cain said to Abel his brother' without giving his words; the Samaritan Pentateuch, Septuagint and Syriac add 'Let us go out to the field'.",
  src="Tov, Textual Criticism"),
 dict(ref="JER.1.1", end="JER.1.1", title="Two editions of Jeremiah",
  note="The Septuagint of Jeremiah is about one-eighth shorter than the Masoretic Text and places the oracles against the nations in a different position. Hebrew fragments from Qumran (4QJerᵇ,ᵈ) support the shorter form, suggesting two editions circulated.",
  src="Tov, Textual Criticism"),
 dict(ref="ROM.16.24", end="ROM.16.24", title="Romans 16:24",
  note="Absent from the earliest manuscripts; the ending of Romans circulates in several forms, and the doxology (16:25–27) appears in different places.",
  src="Metzger, Textual Commentary"),
]
