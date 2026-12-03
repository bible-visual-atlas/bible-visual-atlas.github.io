const SOURCES = {
  "ex": "https://www.esv.org/Exodus+25/",
  "ex24": "https://www.esv.org/Exodus+24/",
  "rev": "https://www.esv.org/Revelation+4/",
  "rev1": "https://www.esv.org/Revelation+1/",
  "sinai": "https://www.biblicalarchaeology.org/daily/ancient-cultures/ancient-egypt/what-is-the-sinai/",
  "sinaiGeo": "https://www.openbible.info/geo/modern/mb374b4",
  "patmos": "https://www.keybiodiversityareas.org/en/site/factsheet/1109",
  "film": "https://www.biblefilmproject.com/",
  "illustrated": "https://illustrated-bible.com/",
  "copyright": "https://www.crossway.org/permissions/",
  "ez": "https://www.esv.org/Ezekiel+1/",
  "isa": "https://www.esv.org/Isaiah+6/"
};
const BOOKS = {
  "ex": {
    "title": {
      "en": "Exodus",
      "zh": "出埃及记"
    },
    "chapter": 25,
    "testament": {
      "en": "Old Testament",
      "zh": "旧约"
    },
    "genre": {
      "en": "Instructions & sacred objects",
      "zh": "指示与圣所器物"
    },
    "source": "https://www.esv.org/Exodus+25/",
    "place": "sinai"
  },
  "rev": {
    "title": {
      "en": "Revelation",
      "zh": "启示录"
    },
    "chapter": 4,
    "testament": {
      "en": "New Testament",
      "zh": "新约"
    },
    "genre": {
      "en": "Apocalyptic vision",
      "zh": "启示文学与异象"
    },
    "source": "https://www.esv.org/Revelation+4/",
    "place": "patmos"
  }
};
const PLACES = {
  "sinai": {
    "name": {
      "en": "Jebel Musa · traditional Sinai",
      "zh": "穆萨山 · 传统西奈山"
    },
    "lat": 28.539722,
    "lon": 33.973333,
    "status": {
      "en": "Disputed identification",
      "zh": "地点有争议"
    },
    "type": "uncertain",
    "ref": "Exodus 24; 25:40",
    "desc": {
      "en": "Exodus locates the instructions in the mountain setting. Jebel Musa is a traditional identification, not an established location of the biblical event. No Exodus route is asserted.",
      "zh": "经文将指示置于山上的叙事背景。穆萨山是传统认定的地点，并非已证实的经文事件发生地；本图不绘制确定的出埃及路线。"
    },
    "source": "https://www.biblicalarchaeology.org/daily/ancient-cultures/ancient-egypt/what-is-the-sinai/",
    "coords": "https://www.openbible.info/geo/modern/mb374b4"
  },
  "patmos": {
    "name": {
      "en": "Patmos · Greece",
      "zh": "拔摩岛 · 希腊"
    },
    "lat": 37.3333,
    "lon": 26.5667,
    "status": {
      "en": "Identifiable geographic place",
      "zh": "可识别的地理地点"
    },
    "type": "known",
    "ref": "Revelation 1:9",
    "desc": {
      "en": "John identifies Patmos as his earthly setting in Revelation 1:9. The heavenly scene of chapter 4 has no terrestrial coordinates.",
      "zh": "启示录1:9记载约翰在拔摩岛；第4章天上宝座属于异象，不具有可在地球地图上标注的坐标。"
    },
    "source": "https://www.esv.org/Revelation+1/",
    "coords": "https://www.keybiodiversityareas.org/en/site/factsheet/1109"
  }
};
const EVIDENCE = {
  "A": {
    "en": "Explicit scripture",
    "zh": "经文明确"
  },
  "B": {
    "en": "Historical / geographic support",
    "zh": "历史或地理资料"
  },
  "C": {
    "en": "Textual inference",
    "zh": "文本推断"
  },
  "D": {
    "en": "Theological reading",
    "zh": "神学解读"
  },
  "E": {
    "en": "Artistic choice",
    "zh": "艺术补充"
  }
};
const ASSETS = [
  {
    "id": "CHR-MOSES-001",
    "type": "character",
    "name": {
      "en": "Moses",
      "zh": "摩西"
    },
    "refs": "Ex 24–25"
  },
  {
    "id": "CHR-JOHN-001",
    "type": "character",
    "name": {
      "en": "John, the seer",
      "zh": "约翰（异象见证者）"
    },
    "refs": "Rev 1:9; 4:1–2"
  },
  {
    "id": "OBJ-ARK-001",
    "type": "object",
    "name": {
      "en": "Ark of the Covenant",
      "zh": "约柜"
    },
    "refs": "Ex 25:10–22"
  },
  {
    "id": "OBJ-TABLE-001",
    "type": "object",
    "name": {
      "en": "Table of the Presence",
      "zh": "陈设饼桌"
    },
    "refs": "Ex 25:23–30"
  },
  {
    "id": "OBJ-LAMP-001",
    "type": "object",
    "name": {
      "en": "Golden lampstand",
      "zh": "金灯台"
    },
    "refs": "Ex 25:31–40"
  },
  {
    "id": "ENV-SINAI-001",
    "type": "environment",
    "name": {
      "en": "Mountain instruction setting",
      "zh": "山上指示场景"
    },
    "refs": "Ex 24–25"
  },
  {
    "id": "ENV-THRONE-001",
    "type": "environment",
    "name": {
      "en": "Heavenly throne vision",
      "zh": "天上宝座异象"
    },
    "refs": "Rev 4:2–11"
  },
  {
    "id": "CRE-FOUR-001",
    "type": "creature",
    "name": {
      "en": "Four living creatures",
      "zh": "四活物"
    },
    "refs": "Rev 4:6–8"
  },
  {
    "id": "GRP-ELDERS-001",
    "type": "character",
    "name": {
      "en": "Twenty-four elders",
      "zh": "二十四位长老"
    },
    "refs": "Rev 4:4,10"
  }
];
const SCENES = [
  {
    "id": "ex-offering",
    "book": "ex",
    "range": "25:1–9",
    "title": {
      "en": "Gifts for a sanctuary",
      "zh": "为圣所奉献"
    },
    "desc": {
      "en": "Materials, willingness and the purpose of the sanctuary.",
      "zh": "材料、甘心奉献与建立圣所的目的。"
    },
    "kind": "materials",
    "assets": [
      "CHR-MOSES-001",
      "ENV-SINAI-001"
    ],
    "details": [
      {
        "type": "A",
        "ref": "25:3–7",
        "text": {
          "en": "Gold, silver, bronze, dyed textiles, wood, oil, spices and stones.",
          "zh": "金、银、铜、染色织物、木材、油、香料和宝石。"
        }
      },
      {
        "type": "A",
        "ref": "25:8–9",
        "text": {
          "en": "A sanctuary is to be made according to the pattern shown.",
          "zh": "按所指示的样式建造圣所。"
        }
      },
      {
        "type": "E",
        "ref": "25:3–7",
        "text": {
          "en": "The diagram uses symbolic swatches, not verified ancient samples.",
          "zh": "图中采用象征性色块，不是已验证的古代实物。"
        }
      }
    ],
    "history": {
      "en": "These instructions follow the mountain narrative of chapter 24. The material list does not provide a complete archaeological inventory.",
      "zh": "这些指示承接第24章山上叙事；材料清单并不是完整的考古实物记录。"
    },
    "theology": {
      "en": "Verse 8 connects the sanctuary with divine presence among the people. The act of giving is presented as voluntary in verse 2.",
      "zh": "第8节将圣所与神在人中间的同在相联系，第2节强调甘心奉献。"
    },
    "version": "0.1.0"
  },
  {
    "id": "ex-ark",
    "book": "ex",
    "range": "25:10–22",
    "title": {
      "en": "The Ark of the Covenant",
      "zh": "约柜"
    },
    "desc": {
      "en": "A sacred chest with precisely described proportions and fittings.",
      "zh": "具有明确比例与构件的神圣器物。"
    },
    "kind": "ark",
    "assets": [
      "OBJ-ARK-001",
      "ENV-SINAI-001",
      "CHR-MOSES-001"
    ],
    "details": [
      {
        "type": "A",
        "ref": "25:10–11",
        "text": {
          "en": "Acacia wood, gold inside and outside; 2.5 × 1.5 × 1.5 cubits.",
          "zh": "皂荚木，内外包金；长2.5肘、宽高各1.5肘。"
        }
      },
      {
        "type": "A",
        "ref": "25:12–15",
        "text": {
          "en": "Four rings, two gold-covered poles, poles remain in rings.",
          "zh": "四个金环，两根包金杠，杠留在环内。"
        }
      },
      {
        "type": "A",
        "ref": "25:17–20",
        "text": {
          "en": "Gold cover, two hammered cherubim facing one another and the cover, wings above.",
          "zh": "纯金盖，两端各一锤制基路伯，彼此相向且面向盖，翼在上方。"
        }
      },
      {
        "type": "E",
        "ref": "25:18–20",
        "text": {
          "en": "Cherubim are represented by abstract wing silhouettes; their anatomy is unspecified.",
          "zh": "基路伯用抽象翼形表示，其具体形态未规定。"
        }
      }
    ],
    "history": {
      "en": "The text provides dimensions, not a surviving object verified as the ark. Cubit length varies; retain the original unit.",
      "zh": "经文给出尺寸，但没有可核对的、已获确认的约柜实物。肘长不一，保留原始单位。"
    },
    "theology": {
      "en": "The cover is associated with divine meeting and instruction in verse 22. Later Jewish and Christian readings develop distinct theological associations.",
      "zh": "第22节将柜盖与神的相会和指示相联系；后来的犹太教与基督教传统各有进一步阐释。"
    },
    "version": "0.1.0"
  },
  {
    "id": "ex-table",
    "book": "ex",
    "range": "25:23–30",
    "title": {
      "en": "The Table of the Presence",
      "zh": "陈设饼桌"
    },
    "desc": {
      "en": "A gold-covered table for bread and vessels.",
      "zh": "盛放陈设饼及器皿的包金桌。"
    },
    "kind": "table",
    "assets": [
      "OBJ-TABLE-001",
      "ENV-SINAI-001"
    ],
    "details": [
      {
        "type": "A",
        "ref": "25:23–25",
        "text": {
          "en": "Acacia wood with gold; 2 × 1 × 1.5 cubits, rim a handbreadth.",
          "zh": "皂荚木包金；长2肘、宽1肘、高1.5肘；边框一掌宽。"
        }
      },
      {
        "type": "A",
        "ref": "25:26–30",
        "text": {
          "en": "Four rings, carrying poles, gold vessels, bread of the presence.",
          "zh": "四环、抬杠、金器皿和陈设饼。"
        }
      },
      {
        "type": "E",
        "ref": "25:30",
        "text": {
          "en": "Bread arrangement is schematic; chapter 25 does not specify the number.",
          "zh": "饼的摆法为示意；第25章未规定数量。"
        }
      }
    ],
    "history": {
      "en": "The object is described as portable. The drawing is a study of the text, not a recovered artifact.",
      "zh": "经文描述可携带的器物；图像是文本研究图，不是出土文物。"
    },
    "theology": {
      "en": "The bread is to be kept continually before God (25:30); the text presents it in the context of sanctuary worship.",
      "zh": "第30节要求饼常摆在神面前，属于圣所敬拜语境。"
    },
    "version": "0.1.0"
  },
  {
    "id": "ex-lamp",
    "book": "ex",
    "range": "25:31–40",
    "title": {
      "en": "The Golden Lampstand",
      "zh": "金灯台"
    },
    "desc": {
      "en": "A single gold work with six branches and seven lamps.",
      "zh": "一体锤制金器，六枝七灯。"
    },
    "kind": "lamp",
    "assets": [
      "OBJ-LAMP-001",
      "ENV-SINAI-001"
    ],
    "details": [
      {
        "type": "A",
        "ref": "25:31–36",
        "text": {
          "en": "One piece of hammered gold; six side branches, almond-like cups, buds and flowers.",
          "zh": "一体锤制纯金；六侧枝、杏花状杯、花萼和花。"
        }
      },
      {
        "type": "A",
        "ref": "25:37–39",
        "text": {
          "en": "Seven lamps, gold tools and a talent of gold for the work and accessories.",
          "zh": "七盏灯、金工具，器物及附件共用一他连得纯金。"
        }
      },
      {
        "type": "E",
        "ref": "25:31–36",
        "text": {
          "en": "Branch curvature and exact decorative shape are not specified.",
          "zh": "枝条弧度及具体装饰形态未规定。"
        }
      }
    ],
    "history": {
      "en": "The classic curved form is a visual convention; the passage does not fix the curvature.",
      "zh": "常见的弧形灯台属于视觉惯例，经文并未规定枝条弧度。"
    },
    "theology": {
      "en": "The lamps illuminate the space before the stand; interpretive traditions attach further symbolic meanings.",
      "zh": "灯照亮灯台前方空间；不同传统赋予其进一步象征意义。"
    },
    "version": "0.1.0"
  },
  {
    "id": "rev-door",
    "book": "rev",
    "range": "4:1–2",
    "title": {
      "en": "An Open Door in Heaven",
      "zh": "天上开启的门"
    },
    "desc": {
      "en": "The transition from earthly narration into a vision.",
      "zh": "由地上叙事转入异象。"
    },
    "kind": "door",
    "assets": [
      "CHR-JOHN-001",
      "ENV-THRONE-001"
    ],
    "details": [
      {
        "type": "A",
        "ref": "4:1–2",
        "text": {
          "en": "An open door, a voice like a trumpet, and a transition in the Spirit.",
          "zh": "开启的门、如号筒的声音、在灵里的转入。"
        }
      },
      {
        "type": "C",
        "ref": "1:9; 4:1–2",
        "text": {
          "en": "Patmos is the earlier narrative setting, not a location of heaven.",
          "zh": "拔摩岛是前文叙事地点，不是天堂的位置。"
        }
      },
      {
        "type": "E",
        "ref": "4:1",
        "text": {
          "en": "Door material and surrounding space are artistic choices.",
          "zh": "门的材质及周围空间属于艺术选择。"
        }
      }
    ],
    "history": {
      "en": "Revelation identifies Patmos in 1:9; chapter 4 describes a visionary setting.",
      "zh": "启示录1:9指出拔摩岛，第4章描述异象空间。"
    },
    "theology": {
      "en": "The open door introduces a revelation of what the seer is shown. The image is metaphorical, not a claim of heavenly architecture.",
      "zh": "开启的门引出见证者所见的启示；图像为象征性表达，并非天堂建筑断言。"
    },
    "version": "0.1.0"
  },
  {
    "id": "rev-throne",
    "book": "rev",
    "range": "4:2–6",
    "title": {
      "en": "The Throne in Heaven",
      "zh": "天上的宝座"
    },
    "desc": {
      "en": "A spatial reading of the throne, elders, lamps and crystal-like sea.",
      "zh": "宝座、长老、七灯与水晶般玻璃海的空间关系。"
    },
    "kind": "throne",
    "assets": [
      "ENV-THRONE-001",
      "GRP-ELDERS-001"
    ],
    "details": [
      {
        "type": "A",
        "ref": "4:2–4",
        "text": {
          "en": "Central throne, gemstone-like appearance, emerald-like rainbow, 24 surrounding thrones and elders.",
          "zh": "中央宝座、宝石般意象、绿宝石般的虹及周围24座和长老。"
        }
      },
      {
        "type": "A",
        "ref": "4:5–6",
        "text": {
          "en": "Lightning, thunder, seven burning lamps and a glass-like sea before the throne.",
          "zh": "闪电雷轰、七盏火灯与宝座前玻璃般的海。"
        }
      },
      {
        "type": "A",
        "ref": "4:6–8",
        "text": {
          "en": "Four living creatures around the throne; see next scene for detail.",
          "zh": "四活物在宝座周围，下一场景详解。"
        }
      },
      {
        "type": "E",
        "ref": "4:2–6",
        "text": {
          "en": "Circular layout, colors, markers and viewing angle are artistic diagram conventions.",
          "zh": "环形布局、色彩、标记及视角均为图解约定。"
        }
      }
    ],
    "history": {
      "en": "An apocalyptic vision, not an archaeological scene. The map links only to the earthly narrative context of Patmos.",
      "zh": "这属于启示文学异象，不是考古场景；地图只关联地上叙事背景拔摩岛。"
    },
    "theology": {
      "en": "The text foregrounds divine sovereignty and worship. Verse 5 identifies the seven lamps with the seven Spirits of God; interpretations vary across traditions.",
      "zh": "经文强调神的主权与敬拜。第5节将七灯与神的七灵相联系；各传统有不同解读。"
    },
    "version": "0.1.0"
  },
  {
    "id": "rev-creatures",
    "book": "rev",
    "range": "4:6–8",
    "title": {
      "en": "The Four Living Creatures",
      "zh": "四活物"
    },
    "desc": {
      "en": "Four distinct beings, each with six wings and many eyes.",
      "zh": "四种不同形象，每个六翼、多眼。"
    },
    "kind": "creatures",
    "assets": [
      "CRE-FOUR-001",
      "ENV-THRONE-001"
    ],
    "details": [
      {
        "type": "A",
        "ref": "4:6–8",
        "text": {
          "en": "Lion-like, calf-like, human-like face, flying-eagle-like. Each has six wings and many eyes.",
          "zh": "如狮、如牛犊、有人脸、如飞鹰；各有六翼、多眼。"
        }
      },
      {
        "type": "C",
        "ref": "Ezek 1; Isa 6",
        "text": {
          "en": "Related imagery appears in earlier prophetic books, but descriptions are not identical.",
          "zh": "早期先知书出现相关意象，但描述并不相同。"
        }
      },
      {
        "type": "E",
        "ref": "4:6–8",
        "text": {
          "en": "Wing shape, eye number and body details are unspecified.",
          "zh": "翼形、眼睛总数及身体细节未规定。"
        }
      }
    ],
    "history": {
      "en": "Visual echoes can be compared with Ezekiel 1 and Isaiah 6 without equating the beings.",
      "zh": "可与以西结书1章、以赛亚书6章对照其视觉呼应，但不可简单等同。"
    },
    "theology": {
      "en": "The four beings praise God continually. Later traditions offer different symbolic readings of the four forms.",
      "zh": "四活物昼夜赞美神。后世传统对四种形态有不同象征解读。"
    },
    "version": "0.1.0"
  },
  {
    "id": "rev-worship",
    "book": "rev",
    "range": "4:9–11",
    "title": {
      "en": "Crowns Before the Throne",
      "zh": "冠冕献于宝座前"
    },
    "desc": {
      "en": "The same throne setting, now emphasizing worship and surrender.",
      "zh": "延续同一宝座场景，突出敬拜与献上冠冕。"
    },
    "kind": "worship",
    "assets": [
      "ENV-THRONE-001",
      "GRP-ELDERS-001",
      "CRE-FOUR-001"
    ],
    "details": [
      {
        "type": "A",
        "ref": "4:9–10",
        "text": {
          "en": "The living creatures give glory; 24 elders fall down and cast crowns before the throne.",
          "zh": "四活物献上荣耀；24位长老俯伏并将冠冕放在宝座前。"
        }
      },
      {
        "type": "A",
        "ref": "4:11",
        "text": {
          "en": "Praise is directed to the Creator.",
          "zh": "赞美指向创造万物的主。"
        }
      },
      {
        "type": "C",
        "ref": "4:2–11",
        "text": {
          "en": "Same vision setting as 4:2–8; reuse established layout without inventing a new location.",
          "zh": "与4:2–8为同一异象场景；沿用布局，不另造地点。"
        }
      },
      {
        "type": "E",
        "ref": "4:10",
        "text": {
          "en": "Marker positions symbolize posture and crowns; timing is schematic.",
          "zh": "标记象征姿态和冠冕，时间表现为示意。"
        }
      }
    ],
    "history": {
      "en": "This is a later action in the same vision, not another earthly place.",
      "zh": "这是同一异象中的后续动作，不是另一个地上地点。"
    },
    "theology": {
      "en": "The elders express worship and acknowledge God as Creator; the crown gesture can be read as submission.",
      "zh": "长老敬拜并承认神为创造者；献冠冕可理解为臣服。"
    },
    "version": "0.1.0"
  }
];
