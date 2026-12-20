# Curated, typed connections. a = earlier/source passage, b = later/receiving passage.
# type: quotation | reference | allusion | thematic | prophecy | historical | development
# conf: explicit | widely-recognized | plausible | debated | thematic
# Every entry is editorial (AI-drafted, awaiting human review) and says so in the app.
PROV = ("Written for this app with AI assistance and not yet reviewed by scholars. "
        "Check quotations against the index of Old Testament quotations in Nestle-Aland 28 / UBS5, "
        "or G. K. Beale & D. A. Carson (eds.), Commentary on the New Testament Use of the Old Testament (2007).")
C = []
def c(a, b, type, conf, expl, why, ctx="", persp=""):
    C.append(dict(id=f"c{len(C)+1:03d}", a=a, b=b, type=type, conf=conf, expl=expl, why=why, ctx=ctx, persp=persp))

# ---------- Direct quotations ----------
c("ISA.7.14","MAT.1.23","prophecy","explicit",
  "Matthew quotes Isaiah's sign of a child called Immanuel ('God with us') and presents Jesus' birth as its fulfilment.",
  "Introduced with a fulfilment formula ('that it might be fulfilled which was spoken by the Lord through the prophet'). The wording follows the Greek Septuagint.",
  "In Isaiah the sign is given to King Ahaz during the Syro-Ephraimite crisis (c. 735 BCE). The Hebrew 'almah means 'young woman'; the Septuagint translated it parthenos, usually 'virgin', which is the form Matthew uses.",
  "Christian tradition reads the verse as a prophecy of the virgin birth. Jewish interpreters, and many critical scholars, read it as a sign fulfilled in Isaiah's own time, with Matthew applying it in a further sense.")
c("HOS.11.1","MAT.2.15","quotation","explicit",
  "Matthew applies 'Out of Egypt I called my son' to the return of the infant Jesus from Egypt.",
  "Fulfilment formula plus a verbatim quotation (closer to the Hebrew than to the Septuagint, which reads 'his children').",
  "In Hosea the 'son' is the nation Israel and the verse recalls the exodus. Matthew reads Israel's story as patterned in Jesus' life (typology), not as a prediction in Hosea's own sense.")
c("MIC.5.2","MAT.2.6","prophecy","explicit",
  "Chief priests cite Micah's oracle about a ruler from Bethlehem when Herod asks where the Messiah is to be born.",
  "Explicit quotation introduced with 'it is written through the prophet'; Matthew adapts the wording and adds a line from 2 Samuel 5:2.",
  "Micah (late 8th c. BCE) looks for a ruler from David's clan; Bethlehem was David's home town (1 Samuel 16).")
c("ISA.40.3","MRK.1.3","quotation","explicit",
  "Mark opens his Gospel with 'the voice of one crying in the wilderness' and applies it to John the Baptist.",
  "Introduced with 'As it is written in Isaiah the prophet'. All four Gospels connect this verse with John (Matthew 3:3; Luke 3:4–6; John 1:23).",
  "In Isaiah 40 the voice announces the return of exiles from Babylon along a highway through the desert. The Gospels follow the Septuagint's punctuation ('a voice crying in the wilderness').")
c("MAL.3.1","MRK.1.2","quotation","explicit",
  "Mark's first quotation, 'I send my messenger before your face', comes from Malachi (combined with Exodus 23:20) before the Isaiah 40:3 quotation in the next verse.",
  "Verbal agreement with Malachi 3:1 and Exodus 23:20 (Septuagint). The earliest manuscripts introduce the combined quotation as 'in Isaiah the prophet'; many later manuscripts, followed by the World English Bible shown here, read 'in the prophets', probably to smooth the attribution.",
  "Malachi 4:5 identifies the coming messenger with Elijah; the Gospels connect this with John the Baptist (Matthew 11:10–14).")
c("DEU.8.3","MAT.4.4","quotation","explicit",
  "Jesus answers the first temptation with 'Man shall not live by bread alone'.",
  "'It is written' plus a verbatim quotation (Septuagint). All three of Jesus' answers in the temptation come from Deuteronomy 6–8.",
  "Deuteronomy recalls Israel's forty years of testing in the wilderness; Jesus' forty days echo that period.")
c("DEU.6.5","MRK.12.30","quotation","explicit",
  "Asked for the greatest commandment, Jesus quotes the Shema, to love God with all your heart, soul, mind and strength.",
  "Mark 12:29–30 quotes Deuteronomy 6:4–5 almost word for word, adding 'mind'.",
  "The Shema ('Hear, O Israel') was recited daily in Jewish practice and remains central to Judaism.")
c("LEV.19.18","MRK.12.31","quotation","explicit",
  "Jesus pairs 'Love your neighbour as yourself' with the Shema as the second great commandment.",
  "Verbatim quotation. Also quoted in Romans 13:9, Galatians 5:14 and James 2:8, making it one of the Torah verses the New Testament cites most.",
  "In Leviticus the 'neighbour' is primarily a fellow Israelite, though 19:34 extends the same love to the resident foreigner. Luke 10:29–37 addresses the question 'who is my neighbour?'.")
c("PSA.110.1","MRK.12.36","quotation","explicit",
  "Jesus cites 'The Lord said to my Lord, sit at my right hand' to question how the Messiah can be merely David's son.",
  "Explicit quotation attributed to David 'in the Holy Spirit'. Psalm 110:1 is the Old Testament verse most often quoted or alluded to in the New Testament (e.g. Acts 2:34–35; Hebrews 1:13).",
  "Psalm 110 is a royal psalm, probably used at a king's enthronement. Its original setting and the meaning of its superscription are debated.")
c("PSA.118.22","MRK.12.10","quotation","explicit",
  "After the parable of the tenants, Jesus quotes 'The stone which the builders rejected has become the head of the corner'.",
  "Introduced with 'Haven't you read this Scripture?'. Also quoted in Acts 4:11 and 1 Peter 2:7.",
  "Psalm 118 is a thanksgiving psalm sung at festivals; 'Hosanna' and 'Blessed is he who comes' (118:25–26) are shouted at Jesus' entry into Jerusalem (Mark 11:9).")
c("PSA.22.1","MRK.15.34","quotation","explicit",
  "On the cross Jesus cries 'My God, my God, why have you forsaken me?', the first line of Psalm 22, given in Aramaic.",
  "Verbatim citation of the psalm's opening line, transliterated and then translated by Mark.",
  "Psalm 22 moves from lament to praise (22:22–31). Interpreters debate whether quoting its first line evokes the whole psalm, including its hopeful ending.")
c("PSA.22.18","JHN.19.24","prophecy","explicit",
  "Soldiers cast lots for Jesus' clothing; John presents this as fulfilling Psalm 22:18.",
  "Fulfilment formula with a verbatim quotation (Septuagint).",
  "In the psalm the image describes the humiliation of a sufferer surrounded by enemies.")
c("HAB.2.4","ROM.1.17","quotation","explicit",
  "Paul's thesis statement in Romans ends with 'The righteous shall live by faith'.",
  "'As it is written' plus quotation. Paul uses the same verse in Galatians 3:11, and Hebrews 10:38 quotes it with a different emphasis.",
  "The Hebrew reads 'the righteous will live by his faithfulness'; the Septuagint reads 'by my (God's) faithfulness'. Paul's shorter form leaves 'faith' open to both human trust and divine faithfulness, a point scholars debate.")
c("GEN.15.6","ROM.4.3","quotation","explicit",
  "Paul quotes 'Abraham believed God, and it was credited to him as righteousness' as his key text for righteousness by faith.",
  "Verbatim quotation (Septuagint), also in Galatians 3:6 and James 2:23.",
  "Paul stresses that the crediting came before circumcision (Romans 4:10). James 2:21–23 uses the same verse but connects it with Abraham's offering of Isaac. See the 'developing idea' link between Romans 3 and James 2.")
c("JER.31.31","HEB.8.8","quotation","explicit",
  "Hebrews quotes Jeremiah's promise of a 'new covenant' in full (Hebrews 8:8–12), the longest Old Testament quotation in the New Testament.",
  "Extended verbatim quotation introduced as God's speech.",
  "Jeremiah addressed Judah around the Babylonian exile, promising a covenant written on the heart. Jesus' words at the Last Supper ('the new covenant in my blood', Luke 22:20; 1 Corinthians 11:25) echo this promise.",
  "Jewish readings see the promise as God's renewed commitment to Israel; Christian readings see it fulfilled in Christ. How Hebrews relates the old and new covenants is a sensitive question in Jewish–Christian dialogue.")
c("JOL.2.28","ACT.2.17","prophecy","explicit",
  "At Pentecost Peter explains the disciples' speaking in tongues as the outpouring of the Spirit foretold by Joel.",
  "'This is what has been spoken through the prophet Joel' followed by an extended quotation (Joel 2:28–32), adapted with 'in the last days'.",
  "Joel promises the Spirit on 'all flesh' (sons and daughters, old and young, servants) in the context of the Day of the LORD. (In Hebrew Bibles this is Joel 3:1–5.)")
c("PSA.16.10","ACT.2.27","prophecy","explicit",
  "Peter argues from 'you will not leave my soul in Hades, nor allow your Holy One to see decay' that the Messiah was to be raised.",
  "Extended quotation of Psalm 16:8–11 (Septuagint); Paul uses 16:10 the same way in Acts 13:35.",
  "The Hebrew speaks of not abandoning the psalmist to Sheol or 'the pit'; the Septuagint's 'decay/corruption' suits the argument about bodily resurrection.")
c("ISA.53.7","ACT.8.32","prophecy","explicit",
  "An Ethiopian official reads Isaiah's description of one led 'as a sheep to the slaughter'; Philip explains it as being about Jesus.",
  "Quotation of Isaiah 53:7–8 (Septuagint), followed by the question 'of whom does the prophet say this?'.",
  "Isaiah 52:13–53:12 is the fourth 'servant song'.",
  "Most Christian traditions identify the suffering servant with Jesus. Jewish interpretation has generally identified the servant with Israel (compare Isaiah 49:3) or another figure; critical scholars debate the servant's original identity.")
c("ISA.61.1","LUK.4.18","quotation","explicit",
  "In the Nazareth synagogue Jesus reads 'The Spirit of the Lord is on me… to proclaim good news to the poor' and says 'Today this Scripture has been fulfilled'.",
  "Direct reading of Isaiah 61:1–2 (with a phrase from 58:6), presented as Jesus' programme.",
  "Isaiah 61 announces liberation in the language of the Jubilee year (Leviticus 25).")
c("GEN.2.24","MAT.19.5","quotation","explicit",
  "Jesus answers a question on divorce with 'the two shall become one flesh'.",
  "Verbatim quotation, also in Mark 10:7–8, 1 Corinthians 6:16 and Ephesians 5:31.",
  "Jesus combines Genesis 1:27 and 2:24 to argue from creation against Deuteronomy 24's divorce permission.")
c("EXO.3.6","MRK.12.26","quotation","explicit",
  "Against the Sadducees, Jesus argues for resurrection from God's words at the burning bush, 'I am the God of Abraham, Isaac and Jacob'.",
  "'Haven't you read in the book of Moses' plus quotation.",
  "The Sadducees accepted only the Torah as authoritative and denied resurrection (Mark 12:18; Acts 23:8), so Jesus argues from the Torah itself.")
c("ISA.6.9","MRK.4.12","quotation","explicit",
  "Jesus explains his use of parables with Isaiah's words about people who 'see but do not perceive'.",
  "Quotation of Isaiah 6:9–10, used in all four Gospels and Acts (Matthew 13:14–15; John 12:40; Acts 28:26–27).",
  "In Isaiah's commission the words are an ironic description of a hardened people.")
c("ZEC.9.9","MAT.21.5","prophecy","explicit",
  "Jesus rides into Jerusalem on a donkey; Matthew quotes 'your King comes to you, humble, riding on a donkey'.",
  "Fulfilment formula with quotation (also John 12:15). Matthew mentions two animals, reading the Hebrew parallelism literally.",
  "Zechariah 9 announces a humble, peaceful king in contrast to war-horses and chariots.")
c("PSA.2.7","HEB.1.5","quotation","explicit",
  "Hebrews cites 'You are my Son, today I have become your father' to show the Son's superiority to angels.",
  "Explicit quotation (also Acts 13:33; Hebrews 5:5). The voice at Jesus' baptism (Mark 1:11) alludes to the same verse.",
  "Psalm 2 is a royal psalm about God's anointed king; the king was called God's 'son' (compare 2 Samuel 7:14).")
c("GEN.12.3","GAL.3.8","quotation","explicit",
  "Paul calls God's promise that 'all the nations will be blessed in you' the gospel announced in advance to Abraham.",
  "Quotation conflating Genesis 12:3 and 18:18.",
  "Paul uses Abraham to argue that non-Jews belong to God's people through faith.")
c("DEU.25.4","1CO.9.9","quotation","explicit",
  "Paul cites 'You shall not muzzle an ox while it treads the grain' to support paying apostles.",
  "'It is written in the law of Moses' plus quotation; also in 1 Timothy 5:18.",
  "An example of Paul applying a Torah law by analogy ('Is it for the oxen that God cares?').")
c("ISA.28.16","ROM.9.33","quotation","explicit",
  "Paul quotes Isaiah's 'stone' laid in Zion, combining it with Isaiah 8:14's 'stone of stumbling'.",
  "Conflated quotation; 1 Peter 2:6–8 combines the same texts with Psalm 118:22, suggesting a shared early Christian collection of 'stone' texts.",
  "")
c("GEN.2.7","1CO.15.45","quotation","explicit",
  "Paul contrasts 'the first man Adam became a living soul' with Christ, 'the last Adam', a life-giving spirit.",
  "'So also it is written' with quotation, expanded with 'first' and 'Adam'.",
  "Paul's Adam–Christ contrast also appears in Romans 5:12–21.")
c("LEV.11.44","1PE.1.16","quotation","explicit",
  "Peter grounds Christian holiness in 'You shall be holy, for I am holy'.",
  "'It is written' with quotation; the refrain recurs in Leviticus 19:2 and 20:7.",
  "In Leviticus holiness concerns purity laws and the community's distinct life.")
c("AMO.9.11","ACT.15.16","quotation","explicit",
  "At the Jerusalem council James cites Amos's promise to rebuild 'the tent of David' to support welcoming non-Jews.",
  "Quotation largely following the Septuagint, which reads 'that the rest of humanity may seek the Lord' where the Hebrew has 'possess the remnant of Edom'.",
  "An example where the argument depends on the Greek text tradition.")
c("PSA.95.7","HEB.3.7","quotation","explicit",
  "Hebrews quotes Psalm 95's warning 'Today, if you will hear his voice, do not harden your hearts' and builds a sermon on it.",
  "Extended quotation (Psalm 95:7–11), introduced 'as the Holy Spirit says'.",
  "The psalm recalls Israel's rebellion in the wilderness (Exodus 17; Numbers 14).")
c("PSA.110.4","HEB.7.17","quotation","explicit",
  "'You are a priest forever, after the order of Melchizedek' underpins Hebrews' argument for Jesus' priesthood.",
  "Repeated quotation (Hebrews 5:6; 7:17, 21).",
  "Melchizedek appears in Genesis 14:18–20 as king of Salem and priest of God Most High; Hebrews 7 interprets that episode.")
c("ISA.56.7","MRK.11.17","quotation","explicit",
  "In the temple Jesus quotes 'My house shall be called a house of prayer for all the nations' and adds Jeremiah's 'den of robbers'.",
  "'Is it not written…' followed by Isaiah 56:7 and an allusion to Jeremiah 7:11.",
  "Jeremiah 7 is the 'temple sermon' warning that the temple would not protect a people practising injustice.")
c("ZEC.12.10","JHN.19.37","prophecy","explicit",
  "After the spear-thrust John cites 'They will look on him whom they pierced'.",
  "'Another Scripture says' plus quotation; Revelation 1:7 alludes to the same verse.",
  "Zechariah 12 describes mourning in Jerusalem 'as for an only son'. The identity of the pierced one in Zechariah is debated.")
c("PSA.78.24","JHN.6.31","quotation","explicit",
  "The crowd quotes 'He gave them bread out of heaven to eat', and Jesus answers that he is the true bread from heaven.",
  "Quotation of Psalm 78:24 (compare Exodus 16:4, 15) introduced with 'as it is written'.",
  "The manna story (Exodus 16) stands behind the whole 'bread of life' discourse in John 6.")
c("JER.31.15","MAT.2.18","quotation","explicit",
  "Matthew links Herod's massacre in Bethlehem with 'Rachel weeping for her children'.",
  "Fulfilment formula with quotation.",
  "In Jeremiah, Rachel (ancestral mother of northern tribes) mourns the exiles at Ramah; the next verses promise their return.")
c("ISA.9.1","MAT.4.15","quotation","explicit",
  "Matthew presents Jesus' move to Capernaum as fulfilling 'the land of Zebulun and Naphtali… the people who sat in darkness saw a great light'.",
  "Fulfilment formula with a quotation of Isaiah 9:1–2 (in Hebrew Bibles 8:23–9:1).",
  "Isaiah's oracle addresses northern territories devastated by Assyria in the 730s BCE.")
c("ISA.53.4","MAT.8.17","prophecy","explicit",
  "Matthew sees Jesus' healings as fulfilling 'He took our infirmities and bore our diseases'.",
  "Fulfilment formula; Matthew's translation is closer to the Hebrew than to the Septuagint (which reads 'sins').",
  "1 Peter 2:24 alludes to the same chapter in the sense of bearing sins.")
c("ISA.25.8","1CO.15.54","quotation","explicit",
  "Paul's resurrection chapter climaxes with 'Death is swallowed up in victory', followed by Hosea's 'Death, where is your sting?'.",
  "'Then what is written will happen' plus a combined quotation of Isaiah 25:8 and Hosea 13:14.",
  "Isaiah 25 describes a banquet on God's mountain at which death is destroyed.")
c("PSA.8.4","HEB.2.6","quotation","explicit",
  "Hebrews reads 'What is man, that you think of him… you have put all things under his feet' as fulfilled in Jesus.",
  "Extended quotation of Psalm 8:4–6 (Septuagint, 'a little lower than the angels'); 1 Corinthians 15:27 also uses 8:6.",
  "In the psalm the words celebrate humanity's dignity within creation (compare Genesis 1:26–28).")
c("EXO.21.24","MAT.5.38","development","explicit",
  "Jesus quotes 'An eye for an eye, and a tooth for a tooth' and then calls his hearers not to retaliate.",
  "Quotation (also Leviticus 24:20; Deuteronomy 19:21) in the 'You have heard… but I say to you' pattern.",
  "In the Torah the rule (lex talionis) limits punishment to proportion in court; Jesus addresses personal retaliation.",
  "Interpreters differ on whether Jesus intensifies, fulfils or relativises the Torah here.")
c("DEU.18.15","ACT.3.22","prophecy","explicit",
  "Peter identifies Jesus as the 'prophet like Moses' God promised to raise up.",
  "Quotation of Deuteronomy 18:15, 19 (also Stephen in Acts 7:37); John 6:14 alludes to the expectation.",
  "In Deuteronomy the promise grounds the continuing role of prophets in Israel; Deuteronomy 34:10 notes that no prophet like Moses had yet arisen.")
c("ISA.42.1","MAT.12.18","quotation","explicit",
  "Matthew quotes Isaiah's first servant song, 'Behold, my servant whom I have chosen… I will put my Spirit on him'.",
  "Fulfilment formula plus Matthew's longest quotation (Isaiah 42:1–4).",
  "The words 'with whom I am well pleased' at Jesus' baptism (Mark 1:11) are widely seen as an allusion to Isaiah 42:1.")
c("ISA.52.7","ROM.10.15","quotation","explicit",
  "Paul quotes 'How beautiful are the feet of those who preach good news' about the sending of messengers.",
  "'As it is written' plus a shortened quotation.",
  "In Isaiah the herald announces to Zion that God reigns and the exiles return.")

# ---------- Explicit references ----------
c("NUM.21.9","JHN.3.14","reference","explicit",
  "Jesus compares his being 'lifted up' to Moses lifting up the bronze serpent in the wilderness.",
  "Names Moses and the event directly.",
  "In Numbers 21 those bitten by snakes looked at the bronze serpent and lived. In John, 'lifted up' refers both to crucifixion and exaltation.")
c("1KI.17.9","LUK.4.26","reference","explicit",
  "Jesus recalls that Elijah was sent to a widow of Zarephath in Sidon, not to Israel's widows.",
  "Names Elijah, the famine and Zarephath; the next verse names Elisha and Naaman the Syrian (2 Kings 5).",
  "Jesus uses the two stories of God's favour to foreigners, provoking the anger of the Nazareth crowd.")
c("JON.1.17","MAT.12.40","reference","explicit",
  "Jesus says 'as Jonah was three days and three nights in the belly of the whale, so the Son of Man will be… in the heart of the earth'.",
  "Names Jonah and quotes the time span (Jonah 1:17 is 2:1 in Hebrew Bibles).",
  "Luke's parallel (11:29–32) focuses on Jonah's preaching and Nineveh's repentance instead.")
c("GEN.22.10","HEB.11.17","reference","explicit",
  "Hebrews lists Abraham's willingness to offer Isaac as an act of faith, adding that he 'considered that God was able to raise up even from the dead'.",
  "Names Abraham, Isaac and the offering.",
  "James 2:21 cites the same episode. In Jewish tradition this is the Akedah ('binding' of Isaac).")
c("1SA.21.6","MRK.2.26","reference","explicit",
  "Jesus defends his disciples' Sabbath grain-picking by recalling David eating the consecrated bread.",
  "Names David and the 'show bread'.",
  "Mark says this happened 'when Abiathar was high priest'; 1 Samuel 21 names Ahimelech (Abiathar's father). Matthew and Luke leave the name out. It is a well-known textual and historical puzzle.")
c("GEN.4.8","1JN.3.12","reference","explicit",
  "John holds up Cain, who 'murdered his brother', as the opposite of love.",
  "Names Cain and the murder. Hebrews 11:4 and Jude 11 also refer to Cain and Abel.",
  "")
c("GEN.7.7","MAT.24.38","reference","explicit",
  "Jesus compares the coming of the Son of Man to 'the days of Noah' before the flood.",
  "Names Noah, the ark and the flood.",
  "Luke 17:26–30 adds the days of Lot.")
c("EXO.12.21","1CO.5.7","reference","explicit",
  "Paul calls Christ 'our Passover' who has been sacrificed and urges the church to clear out 'old yeast'.",
  "Explicit reference to the Passover lamb and unleavened bread.",
  "John's Gospel places Jesus' death at the time the Passover lambs were slaughtered (John 19:14, 36).")
c("EXO.14.22","1CO.10.2","reference","explicit",
  "Paul says Israel was 'baptized into Moses in the cloud and in the sea'.",
  "Explicit reference to the cloud and the sea crossing; Paul calls these events 'examples' (types, 10:6).",
  "A clear case of typological reading, where an earlier event is read as a pattern for a later one.")
c("EXO.34.30","2CO.3.7","reference","explicit",
  "Paul contrasts the fading glory on Moses' face with the greater glory of the Spirit's ministry.",
  "Explicit reference to Moses' shining face and veil (Exodus 34:29–35).",
  "Paul's interpretation (that the glory was fading) goes beyond what Exodus says. It is Paul's own interpretation.")
c("MAL.4.5","MAT.17.12","reference","explicit",
  "Jesus says Elijah has already come, and the disciples understand he means John the Baptist.",
  "Explicit discussion of the expectation that Elijah must come first (Malachi 4:5; compare Matthew 11:14).",
  "Malachi's promise of Elijah's return remains part of the Jewish Passover Seder tradition.")
c("DAN.9.27","MAT.24.15","reference","explicit",
  "Jesus warns of 'the abomination of desolation, spoken of through Daniel the prophet'.",
  "Names Daniel; the phrase appears in Daniel 9:27, 11:31 and 12:11.",
  "1 Maccabees 1:54 uses the same phrase for the altar Antiochus IV set up in the temple in 167 BCE, which most scholars see as Daniel's original reference.",
  "Readers differ on whether Jesus refers to events of 70 CE, to a future event, or both.")
c("GEN.14.18","HEB.7.1","reference","explicit",
  "Hebrews retells Melchizedek's meeting with Abraham and interprets his name as 'king of righteousness'.",
  "Explicit retelling of Genesis 14:17–20.",
  "Melchizedek also appears in a Qumran text (11QMelchizedek) as a heavenly figure, showing wider interest in him in Second Temple Judaism.")

# ---------- Allusions and echoes ----------
c("GEN.1.1","JHN.1.1","allusion","widely-recognized",
  "John opens with 'In the beginning', deliberately echoing the first words of Genesis.",
  "Identical opening phrase in the Septuagint (en archē); creation themes of light, darkness and life follow (John 1:3–5).",
  "John presents the Word (Logos) as present and active at creation.")
c("GEN.3.15","ROM.16.20","allusion","plausible",
  "Paul's promise that 'God will soon crush Satan under your feet' is often heard as an echo of the serpent being struck on the head.",
  "Shared imagery of crushing the enemy underfoot; no explicit quotation.",
  "Revelation 12:9 later identifies 'the old serpent' with the devil; Genesis itself does not make that identification.",
  "Christian tradition has called Genesis 3:15 the 'first gospel' (protoevangelium). Jewish interpretation and many modern scholars read it as describing ongoing hostility between humans and snakes.")
c("DAN.7.13","MRK.14.62","allusion","widely-recognized",
  "Before the high priest Jesus speaks of 'the Son of Man sitting at the right hand of Power, and coming with the clouds of the sky'.",
  "Combines the language of Daniel 7:13 ('one like a son of man, coming with the clouds') and Psalm 110:1.",
  "In Daniel the figure receives an everlasting kingdom; Daniel 7:18, 27 connects it with 'the holy ones'.",
  "Scholars debate how 'Son of Man' was understood in Jesus' time, whether as a title, as an idiom for 'a human being', or both.")
c("ISA.65.17","REV.21.1","allusion","widely-recognized",
  "John sees 'a new heaven and a new earth', the language of Isaiah's promise.",
  "Distinctive shared phrase; 2 Peter 3:13 also echoes it.",
  "Isaiah 65 describes renewed Jerusalem with long life and no weeping.")
c("GEN.2.9","REV.22.2","allusion","widely-recognized",
  "The tree of life, last seen in Eden, reappears beside the river of the new Jerusalem.",
  "Same named object; Revelation 2:7 and 22:14, 19 also mention it.",
  "The Bible's first and last chapters frame the story with garden imagery.")
c("EZK.47.12","REV.22.2","allusion","widely-recognized",
  "Ezekiel's river flowing from the temple, lined with trees whose leaves heal, shapes John's vision.",
  "Close parallels include the river from God's dwelling, fruit every month and leaves for healing.",
  "Revelation reuses Ezekiel's imagery extensively (compare Ezekiel 40–48 and Revelation 21–22).")
c("EZK.34.23","JHN.10.11","allusion","widely-recognized",
  "Jesus' 'I am the good shepherd' recalls Ezekiel's indictment of bad shepherds and God's promise to shepherd his flock.",
  "Shared shepherd imagery and themes of scattered sheep and a single shepherd (John 10:16; Ezekiel 34:23; 37:24).",
  "Psalm 23 ('Yahweh is my shepherd') is another widely recognised background.")
c("ISA.5.1","MRK.12.1","allusion","widely-recognized",
  "The parable of the wicked tenants begins with details from Isaiah's 'song of the vineyard'.",
  "The wording matches closely, with the planted vineyard, hedge, winepress and tower (Septuagint wording).",
  "In Isaiah the vineyard is 'the house of Israel' (5:7), which helps hearers recognise the parable as aimed at Jerusalem's leaders (Mark 12:12).")
c("EXO.3.14","JHN.8.58","allusion","debated",
  "Jesus' 'Before Abraham came into existence, I AM' is often linked with God's self-name 'I AM' at the burning bush.",
  "The Greek egō eimi echoes Exodus 3:14 and the Septuagint of Isaiah 43:10 and 41:4; the crowd's reaction (8:59) suggests a claim they found blasphemous.",
  "",
  "Many interpreters see a claim to divine identity; others read 'I am (he)' more modestly. The link to Exodus 3:14 is widely held but debated in strength.")
c("PRO.8.22","JHN.1.3","allusion","plausible",
  "Personified Wisdom, present with God 'before his works of old', is often seen as background to John's Word through whom all things were made.",
  "Thematic and conceptual overlap (pre-existence, agency in creation) rather than shared wording. Colossians 1:15–17 shows similar ideas.",
  "Wisdom of Solomon 7–9 develops the figure further in Second Temple Judaism.",
  "The degree to which Wisdom traditions shaped New Testament Christology is debated.")
c("GEN.28.12","JHN.1.51","allusion","widely-recognized",
  "Jesus promises Nathanael he will see 'angels of God ascending and descending on the Son of Man', echoing Jacob's ladder.",
  "Distinctive shared image of angels ascending and descending.",
  "Jacob named the place Bethel, 'house of God'; John presents Jesus as the meeting point of heaven and earth.")
c("1SA.2.1","LUK.1.46","allusion","widely-recognized",
  "Mary's song (the Magnificat) closely parallels Hannah's song.",
  "They share themes and structure, with rejoicing in God, the proud and humble reversed, and the hungry filled.",
  "Both songs come from women who conceive by God's intervention.")
c("GEN.49.9","REV.5.5","allusion","widely-recognized",
  "Christ is called 'the Lion of the tribe of Judah', recalling Jacob's blessing of Judah as a lion's cub.",
  "Distinctive title combining Genesis 49:9 with 'the Root of David' (Isaiah 11:1, 10).",
  "Revelation immediately subverts the image, because the Lion appears as a slain Lamb (5:6).")
c("ISA.53.7","JHN.1.29","allusion","debated",
  "John the Baptist calls Jesus 'the Lamb of God, who takes away the sin of the world'.",
  "There is no single source verse. Proposed backgrounds include the Passover lamb (Exodus 12), the servant led like a lamb (Isaiah 53:7), the ram provided for Abraham (Genesis 22:8) and the conquering lamb of Jewish apocalyptic.",
  "",
  "Which background John intends is debated; many interpreters think several are combined.")
c("NUM.24.17","MAT.2.2","allusion","debated",
  "The magi's star is often connected with Balaam's oracle, 'a star will come out of Jacob'.",
  "Thematic link only; Matthew does not cite Numbers.",
  "Numbers 24:17 was read messianically in Second Temple Judaism (e.g. the Qumran Damascus Document) and the 2nd-century rebel leader Simon was called Bar Kokhba, 'son of the star'.")
c("2SA.7.13","LUK.1.32","allusion","widely-recognized",
  "Gabriel promises that God will give Mary's son 'the throne of his father David' and an endless kingdom.",
  "The wording closely echoes Nathan's oracle, with the throne, the son of God and a kingdom forever.",
  "2 Samuel 7 is the foundation of the Davidic covenant and of later royal-messianic hope (compare Psalm 89).")

# ---------- Thematic parallels ----------
c("AMO.5.24","MIC.6.8","thematic","thematic",
  "Two eighth-century prophets put justice above ritual, with 'let justice roll down like waters' and 'do justly, love mercy, walk humbly'.",
  "Shared theme and period, no literary dependence claimed.",
  "Both prophets criticise worship that coexists with exploitation of the poor (Amos 5:21–23; Micah 6:6–7).")
c("GEN.11.9","ACT.2.6","thematic","debated",
  "Babel's confusion of languages and Pentecost's understanding in every language are often read as a pair.",
  "Thematic reversal only; Acts does not mention Babel.",
  "",
  "A long-standing Christian interpretation; scholars differ on whether Luke intended it.")
c("PSA.23.1","JHN.10.11","thematic","thematic",
  "The shepherd image for God (Psalm 23) and Jesus' self-description as the good shepherd.",
  "Shared metaphor; ancient Near Eastern kings were also called shepherds.",
  "")
c("GEN.1.27","GAL.3.28","thematic","plausible",
  "Paul's 'there is neither… male and female' may echo the wording of Genesis 1:27, 'male and female he created them'.",
  "Paul switches from 'neither…nor' to 'male and female' (Greek arsen kai thēly), the exact phrase of Genesis 1:27 in the Septuagint.",
  "",
  "Interpreters debate whether the echo implies a 'new creation' reading.")

# ---------- Historical / narrative relationships ----------
c("2SA.22.2","PSA.18.2","historical","explicit",
  "David's song of deliverance appears twice, in 2 Samuel 22 and as Psalm 18, with minor differences.",
  "Near-identical parallel texts.",
  "Comparing the two is a classic exercise in textual transmission.")
c("2KI.18.13","ISA.36.1","historical","explicit",
  "The account of Sennacherib's invasion and Hezekiah's illness appears in both 2 Kings 18–20 and Isaiah 36–39.",
  "Extended parallel narratives with close wording.",
  "Sennacherib's own annals (on the Taylor and Chicago prisms) describe the 701 BCE campaign and say he shut Hezekiah up in Jerusalem 'like a bird in a cage'. This is evidence for the event from outside the Bible, told from the Assyrian side.")
c("2CH.36.22","EZR.1.1","historical","explicit",
  "Chronicles ends and Ezra begins with the same words, the decree of Cyrus allowing the exiles to return.",
  "Verbatim overlap of 2 Chronicles 36:22–23 and Ezra 1:1–3a.",
  "The Cyrus Cylinder (British Museum) records Cyrus's policy of restoring displaced peoples and their sanctuaries, though it does not mention Judah.")
c("2KI.25.9","JER.52.13","historical","explicit",
  "The burning of the temple by Nebuzaradan is told in both 2 Kings 25 and Jeremiah 52.",
  "Near-identical parallel accounts; 2 Chronicles 36:19 gives a shorter version.",
  "Jerusalem fell to Babylon in 587 or 586 BCE (scholars differ by a year). Lamentations mourns the event.")
c("MRK.4.3","MAT.13.3","historical","explicit",
  "The parable of the sower appears in Mark, Matthew and Luke (8:5).",
  "Synoptic parallel with closely matching wording and order.",
  "Most scholars think Matthew and Luke used Mark (the 'Markan priority' view); others hold different solutions to the Synoptic Problem.")
c("MRK.6.41","JHN.6.11","historical","explicit",
  "The feeding of the five thousand is the only miracle besides the resurrection told in all four Gospels.",
  "The details match, with five loaves, two fish, five thousand men and twelve baskets.",
  "")
c("1CO.11.24","LUK.22.19","historical","explicit",
  "Paul's account of the Last Supper and Luke's share distinctive wording ('do this in remembrance of me', 'the new covenant in my blood').",
  "Close verbal agreement; Paul says he 'received from the Lord' what he handed on (1 Corinthians 11:23).",
  "1 Corinthians (c. 53–55 CE) is likely the earliest written account of the Last Supper. Some manuscripts of Luke lack 22:19b–20.")
c("ACT.9.3","GAL.1.15","historical","explicit",
  "Luke's narrative of Paul's conversion and Paul's own brief account of God revealing his Son to him.",
  "Same event described by two authors; Acts tells it three times (chs. 9, 22, 26).",
  "Historians compare the accounts and note differences, e.g. in Paul's movements after the event (Galatians 1:16–19).")
c("RUT.4.17","MAT.1.5","historical","explicit",
  "Ruth the Moabite, great-grandmother of David, is named in Matthew's genealogy of Jesus.",
  "Named persons in the genealogy (Boaz, Ruth, Obed, Jesse).",
  "Matthew's genealogy unusually names four women before Mary (Tamar, Rahab, Ruth, and 'the wife of Uriah').")
c("MAT.1.16","LUK.3.23","historical","explicit",
  "Matthew and Luke give two different genealogies of Jesus.",
  "Both trace Jesus through Joseph, but the names between David and Joseph differ (e.g. Joseph's father is Jacob in Matthew, Heli in Luke).",
  "",
  "Proposed explanations include one list following Mary's line, levirate marriage, or differing theological purposes; none is universally accepted.")
c("2PE.2.4","JUD.1.6","historical","widely-recognized",
  "2 Peter 2 and Jude share a long sequence of examples and phrases about false teachers.",
  "Extensive parallels in order and wording; most scholars think 2 Peter used Jude.",
  "Jude cites traditions also found in 1 Enoch (Jude 14–15) and the Assumption of Moses (Jude 9); 2 Peter omits the explicit Enoch quotation.")
c("PSA.14.1","PSA.53.1","historical","explicit",
  "Psalms 14 and 53 are nearly the same psalm.",
  "Near-identical text. Psalm 53 uses 'God' (Elohim) where Psalm 14 uses 'Yahweh' in places.",
  "Psalms 42–83 (the 'Elohistic Psalter') prefer 'God' over the divine name, which may explain the difference.")
c("1MA.1.54","DAN.11.31","historical","widely-recognized",
  "1 Maccabees records the 'abomination of desolation' set up in the temple in 167 BCE, the phrase used in Daniel.",
  "Shared distinctive phrase; 1 Maccabees dates the event precisely.",
  "Most critical scholars read Daniel 11 as a detailed account of Seleucid history up to Antiochus IV; traditional readers see predictive prophecy.")

# ---------- Developing / contrasting ideas ----------
c("EXO.20.5","EZK.18.20","development","explicit",
  "The Ten Commandments speak of visiting parents' sin on children 'to the third and fourth generation'; Ezekiel insists 'the son shall not bear the iniquity of the father'.",
  "Ezekiel 18:2 quotes and rejects a proverb ('the fathers have eaten sour grapes'); Deuteronomy 24:16 and Jeremiah 31:29–30 also stress individual responsibility.",
  "Ezekiel addresses exiles who felt punished for earlier generations.",
  "Readers reconcile the texts differently. Some see development, others different subjects (divine judgment vs. human courts).")
c("ROM.3.28","JAS.2.24","development","explicit",
  "Paul writes 'a man is justified by faith apart from the works of the law'. James writes 'a man is justified by works, and not only by faith'.",
  "Both use Abraham and Genesis 15:6, with opposite-sounding conclusions.",
  "Many scholars argue they mean different things by 'works' (for Paul, works of the Torah such as circumcision; for James, acts of mercy) and by 'faith'.",
  "This contrast was central in Reformation debates; Luther famously called James 'an epistle of straw'. Catholic, Orthodox and Protestant traditions harmonise the texts in different ways.")
c("2SA.24.1","1CH.21.1","development","explicit",
  "In Samuel, Yahweh incites David to take a census; in the later Chronicles version, 'Satan' does.",
  "Parallel accounts of the same event with a different agent named.",
  "Often cited to show how the idea of Satan developed. In earlier texts (e.g. Job 1–2; Zechariah 3) 'the satan' is an accuser in God's court; Chronicles may be the first use of Satan as a proper name.")
c("JOB.1.6","REV.12.9","development","widely-recognized",
  "From 'the satan' (the accuser) among God's council in Job to 'the great dragon… the old serpent, who is called the devil and Satan' in Revelation.",
  "Shows how a figure develops across centuries of writing; Revelation also calls him 'the accuser of our brothers' (12:10).",
  "In Job the Hebrew has the definite article (ha-satan), suggesting a role rather than a name.")
c("PSA.6.5","DAN.12.2","development","widely-recognized",
  "Early laments say the dead cannot praise God in Sheol; Daniel 12:2 speaks of many who sleep in the dust awakening, 'some to everlasting life'.",
  "Daniel 12:2 is widely regarded as the clearest Hebrew Bible statement of individual resurrection.",
  "Earlier texts describe Sheol as a shadowy realm of all the dead (Ecclesiastes 9:5, 10). Hope for resurrection grows in later texts (compare Isaiah 26:19; 2 Maccabees 7).")
c("DAN.12.2","1CO.15.20","development","widely-recognized",
  "Paul presents Christ's resurrection as the 'first fruits' of the general resurrection that Jewish apocalyptic expected at the end.",
  "Builds on the expectation of a general resurrection; Paul's argument fills 1 Corinthians 15.",
  "In Jesus' day Pharisees affirmed resurrection and Sadducees denied it (Acts 23:8).")
c("DEU.23.3","RUT.1.16","development","debated",
  "Deuteronomy excludes Moabites from the assembly; the book of Ruth celebrates a Moabite woman who joins Israel and becomes David's ancestor.",
  "Thematic tension within the canon; Ruth never cites Deuteronomy.",
  "Isaiah 56:3–7 also welcomes foreigners who keep the covenant; Ezra 9–10 and Nehemiah 13:1–3 apply Deuteronomy strictly.",
  "Some scholars read Ruth as a response to the strict policies of Ezra–Nehemiah; others date it earlier and see no polemic.")
c("EXO.20.11","DEU.5.15","development","explicit",
  "The two versions of the Sabbath commandment give different reasons, creation in Exodus and the exodus from slavery in Deuteronomy.",
  "Parallel versions of the Ten Commandments with different motive clauses.",
  "Jesus' saying 'The Sabbath was made for man' (Mark 2:27) continues the conversation.")
c("GEN.15.6","JAS.2.23","development","explicit",
  "James quotes the same verse as Paul but reads it together with Abraham's offering of Isaac (Genesis 22).",
  "Verbatim quotation used in a different argument.",
  "See the Romans 3:28 / James 2:24 connection.")
c("EZK.37.5","JHN.20.22","allusion","plausible",
  "God's breath giving life to dry bones, and the risen Jesus breathing on the disciples ('Receive the Holy Spirit').",
  "The rare verb 'breathed on' (enephysēsen) appears in the Septuagint of Genesis 2:7 and Ezekiel 37:9.",
  "In Hebrew, ruach means breath, wind and spirit, and Ezekiel 37 plays on all three.")
