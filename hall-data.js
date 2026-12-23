// UCL 2026/27. Weekly GBP. Previous year is 2025/26. See README for sources.
const halls = [
  {
    "name":"Endsleigh Gardens","slug":"endsleigh-gardens","address":"9–11 Endsleigh Gardens, WC1H 0ED","pos":[51.5262769,-0.1315124],"operator":"UCL 自营","cover":"0_7","alias":"尤斯顿","minutes":6,"travel":"步行","via":"","walk":6,"weeks":51,
    "rooms": [
      {"name":"Single","type":"single","price":217,"beds":4,"prevBeds":4,"prevPrice":211.26,"img":"0_4"},
      {"name":"Large single","type":"single","price":244.72,"beds":7,"prevBeds":7,"prevPrice":238.28,"img":"0_5"},
      {"name":"Studio","type":"studio","price":351.12,"beds":4,"prevBeds":4,"prevPrice":341.88,"img":"0_6"},
      {"name":"Large studio","type":"studio","price":368.69,"beds":12,"prevBeds":12,"prevPrice":358.96,"img":"0_7"},
      {"name":"1 bedroom flat","type":"flat","price":433.16,"beds":2,"prevBeds":2,"prevPrice":421.68,"img":"0_11"}
    ]
  },
  {
    "name":"Unite St Pancras Way","slug":"unite-st-pancras-way","address":"11–13 St Pancras Way, NW1 0PT","pos":[51.538232,-0.1333869],"operator":"Unite Students","cover":"1_7","alias":"圣潘克拉斯","minutes":22,"travel":"1 路公交","via":"Chenies Place → Tavistock Square","walk":31,"weeks":51,
    "rooms": [
      {"name":"Single ensuite","type":"ensuite","price":351,"beds":531,"prevBeds":526,"prevPrice":337,"img":"1_4","note":"床位含本科生及返校生。"},
      {"name":"Studio","type":"studio","price":444,"beds":2,"prevBeds":15,"prevPrice":431,"img":"1_7"},
      {"name":"High studio","type":"studio","price":460,"beds":35,"prevBeds":"改档","prevPrice":"改档","img":"1_8","caption":"同楼 Studio","note":"上年两档 Premium 各 11 个床位，周租 £442 和 £452，无法逐间对应。"},
      {"name":"Accessible studio","type":"studio","price":444,"beds":3,"prevBeds":3,"prevPrice":431,"img":"1_7","caption":"同楼 Studio"}
    ]
  },
  {
    "name":"urbanest King’s Cross","slug":"urbanest-kings-cross","address":"Canal Reach, N1C 4BD","pos":[51.5395097,-0.1246275],"operator":"urbanest","cover":"2_7","alias":"国王十字 国王十字站","minutes":18,"travel":"390 路公交","via":"York Way / Freight Lane → British Library","walk":36,"weeks":51,
    "rooms": [
      {"name":"Single","type":"single","price":312.13,"beds":96,"prevBeds":96,"prevPrice":301.7,"img":"2_9","caption":"共用厨房"},
      {"name":"Single ensuite","type":"ensuite","price":336.21,"beds":352,"prevBeds":355,"prevPrice":325.01,"img":"2_4"},
      {"name":"Accessible ensuite","type":"ensuite","price":336.21,"beds":31,"prevBeds":31,"prevPrice":325.01,"img":"2_2","caption":"公寓外观"},
      {"name":"Studio","type":"studio","price":494.13,"beds":43,"prevBeds":43,"prevPrice":477.61,"img":"2_7"},
      {"name":"Accessible studio","type":"studio","price":494.13,"beds":11,"prevBeds":11,"prevPrice":477.61,"img":"2_2","caption":"公寓外观"},
      {"name":"En-suite Room","type":"ensuite","price":455,"img":"2_4","direct":true,"caption":"同楼参考图"},
      {"name":"Studio Apartment","type":"studio","price":582,"img":"2_7","direct":true,"caption":"同楼参考图"},
      {"name":"Luxury Studio","type":"studio","price":709,"img":"luxe","direct":true,"caption":"官网房型图"}
    ]
  },
  {
    "name":"urbanest St Pancras","slug":"urbanest-st-pancras","address":"103B Camley Street, N1C 4BN","pos":[51.537988,-0.1307413],"operator":"urbanest","cover":"3_7","alias":"圣潘克拉斯","minutes":20,"travel":"1 路公交","via":"Chenies Place → Tavistock Square","walk":30,"weeks":51,
    "rooms": [
      {"name":"Single","type":"single","price":343.56,"beds":97,"prevBeds":97,"prevPrice":325.85,"img":"3_4"},
      {"name":"Single ensuite","type":"ensuite","price":399.77,"beds":176,"prevBeds":179,"prevPrice":379.19,"img":"3_5"},
      {"name":"Accessible ensuite","type":"ensuite","price":399.77,"beds":9,"prevBeds":9,"prevPrice":379.19,"img":"3_2","caption":"公寓外观"},
      {"name":"Studio","type":"studio","price":529.06,"beds":12,"prevBeds":12,"prevPrice":501.9,"img":"3_7"},
      {"name":"Accessible studio","type":"studio","price":529.06,"beds":8,"prevBeds":8,"prevPrice":501.9,"img":"3_2","caption":"公寓外观"},
      {"name":"Twin studio","type":"twin","price":272.86,"beds":8,"prevBeds":8,"prevPrice":260.96,"img":"3_2","caption":"公寓外观"}
    ]
  },
  {
    "name":"Garden Halls","slug":"garden-halls","address":"Cartwright Gardens, WC1H 9EF","pos":[51.52611,-0.1270492],"operator":"University of London","cover":"uni2","alias":"花园宿舍","minutes":8,"travel":"步行","via":"","walk":8,"weeks":50,
    "rooms": [
      {"name":"Townhouse","type":"single","price":339.92,"beds":27,"prevBeds":18,"prevPrice":324.42,"img":"uni2","source":"https://www.london.ac.uk/about/services/halls/garden-halls/townhouse-single"}
    ]
  },
  {
    "name":"Handel Mansions","slug":"handel-mansions","address":"3 Handel Street, WC1N 1PA","pos":[51.5255464,-0.1224673],"operator":"University of London","cover":"uni5","alias":"亨德尔","minutes":11,"travel":"步行","via":"","walk":11,"weeks":50,
    "rooms": [
      {"name":"Small single","type":"single","price":264.08,"beds":5,"prevBeds":"未列","prevPrice":"未列","img":"uni6","source":"https://www.london.ac.uk/about/services/halls/handel-mansions/small-single-shared"},
      {"name":"Medium single","type":"single","price":285.35,"beds":5,"prevBeds":11,"prevPrice":277.08,"img":"uni5","source":"https://www.london.ac.uk/about/services/halls/handel-mansions/medium-single-shared"},
      {"name":"Large single","type":"single","price":306.62,"beds":11,"prevBeds":15,"prevPrice":297.73,"img":"uni4","source":"https://www.london.ac.uk/about/services/halls/handel-mansions/large-single-shared"},
      {"name":"Large single plus","type":"single","price":318.9,"beds":5,"prevBeds":"未列","prevPrice":"未列","img":"uni3","source":"https://www.london.ac.uk/about/services/halls/handel-mansions/large-single-plus-shared","note":"校方与 Large single 使用同一张照片。"}
    ]
  },
  {
    "name":"Eleanor Rosa House","slug":"eleanor-rosa-house","address":"2 Lett Road, E15 2RA","pos":[51.53811,-0.0018243],"operator":"University of London","cover":"uni0","alias":"斯特拉特福 Stratford","minutes":46,"travel":"地铁转公交","via":"Stratford 乘 Central 线至 Holborn，换 68 路至 Russell Square","weeks":50,
    "rooms": [
      {"name":"Standard ensuite","type":"ensuite","price":299.85,"beds":50,"prevBeds":38,"prevPrice":284.67,"img":"uni0","source":"https://www.london.ac.uk/about/services/halls/eleanor-rosa-house/standard-single"},
      {"name":"Standard ensuite plus","type":"ensuite","price":308.73,"beds":110,"prevBeds":112,"prevPrice":292.88,"img":"uni1","source":"https://www.london.ac.uk/about/services/halls/eleanor-rosa-house/standard-single-plus"}
    ]
  },
  {
    "name":"urbanest Canary Wharf","slug":"urbanest-canary-wharf","address":"2 Trafalgar Way, E14 5SP","pos":[51.507041,-0.0096205],"operator":"urbanest","cover":"7_7","alias":"金丝雀码头","minutes":49,"travel":"伊丽莎白线","via":"Canary Wharf → Tottenham Court Road，步行至 IOE","weeks":51,
    "rooms": [
      {"name":"Single ensuite","type":"ensuite","price":340.41,"beds":"未分列","prevBeds":"未列","prevPrice":"未列","img":"7_7"},
      {"name":"Accessible studio","type":"studio","price":401.73,"beds":"未分列","prevBeds":"未列","prevPrice":"未列","img":"7_10"}
    ]
  }
]
