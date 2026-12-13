// Researched 2026-11-26, and items added 2026-12-13. Each item cites where its answer comes from.
const ACT = 'ACT Recyclopaedia';
const RNY = 'Planet Ark RecyclingNearYou';
const SA = 'Green Industries SA Which Bin';
const NSW_FOGO = 'NSW EPA: What can and can’t go in your FOGO bin';
const GE = 'Glen Eira City Council A–Z guide';
const SYD = 'City of Sydney: What Christmas left behind';
const PENRITH = 'Penrith City Council: Christmas waste tips';
const GE_AZ =
  'https://www.gleneira.vic.gov.au/services/rubbish-and-recycling/rubbish-or-recyclable-our-a-z-guide';
const ACT_ITEMS = 'https://www.cityservices.act.gov.au/recyclopaedia/items';
const SA_AZ = 'https://www.whichbin.sa.gov.au/a-z-items';
const SYD_URL =
  'https://news.cityofsydney.nsw.gov.au/articles/what-christmas-left-behind-a-guide-to-what-you-can-and-cant-recycle';
const PENRITH_URL = 'https://penrithcity.nsw.gov.au/waste-environment/waste/christmas-waste-tips';
const NSW_FOGO_URL =
  'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/what-can-go-in-your-fogo-bin';

export const ITEM_DATA = [
  {
    slug: 'pizza-boxes',
    aliases: ['pizza box', 'greasy cardboard'],
    name: 'Pizza boxes',
    bin: 'recycling',
    answer:
      'Empty pizza boxes go in the recycling bin. Scrape out leftover food first; a little grease is fine in most areas.',
    prepare: ['Remove leftover food, crusts and cheese', 'Flatten the box'],
    varies:
      'Some councils with a food and garden organics (FOGO) bin, such as those in South Australia, ask you to put greasy, food-stained boxes in the green organics bin. NSW FOGO rules do not allow pizza boxes in the FOGO bin.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/p/pizza-boxes' },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/tips/green-bin-greasy-pizza-boxes' },
      {
        name: NSW_FOGO,
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/what-can-go-in-your-fogo-bin',
      },
    ],
  },
  {
    slug: 'batteries',
    aliases: [
      'battery',
      'AA batteries',
      'button batteries',
      'lithium batteries',
      'power banks',
      'e-bike battery',
      'e-scooter battery',
    ],
    name: 'Batteries',
    bin: 'none',
    answer:
      'Batteries never go in any household bin. They can spark and start fires in garbage trucks and recycling plants, even when they seem flat.',
    prepare: ['Put sticky tape over the terminals (both sides of button batteries)'],
    dropOff:
      'Take household batteries (AA, AAA, C, D, 9V, button and rechargeable) to a free B-cycle drop-off point, found at many supermarkets and hardware stores. Devices with built-in batteries go to e-waste drop-off.',
    sources: [
      { name: RNY, url: 'https://recyclingnearyou.com.au/material/home/batteries-single-use' },
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/b/batteries-household',
      },
    ],
  },
  {
    slug: 'soft-plastics',
    aliases: ['plastic bags', 'shopping bags', 'plastic wrap', 'scrunchable plastic'],
    name: 'Soft plastics (plastic bags and wrappers)',
    bin: 'none',
    answer:
      'Soft plastics, anything you can scrunch in your hand, do not go in the recycling bin. Take clean, dry soft plastics to a supermarket drop-off; if you have none nearby, put them in the general waste bin.',
    prepare: ['Make sure they are empty, clean and dry'],
    varies:
      'The REDcycle supermarket program closed in November 2022. Some councils run their own soft plastics services, such as Curby in Central Coast and Newcastle (NSW), so check with yours.',
    dropOff:
      'As of December 2026, more than 700 Woolworths supermarkets and some Coles stores collect household soft plastics in store.',
    sources: [
      { name: RNY, url: 'https://recyclingnearyou.com.au/material/home/soft-plastics' },
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/s/soft-plastics' },
    ],
  },
  {
    slug: 'coffee-cups',
    aliases: ['takeaway coffee cup', 'disposable cup', 'coffee cup lids'],
    name: 'Takeaway coffee cups',
    bin: 'general',
    answer:
      'Takeaway coffee cups and their lids go in the general waste bin. Most cups have a plastic lining that recycling plants cannot separate.',
    varies:
      'In South Australia, cups certified compostable (AS 4736 logo) can go in the green organics bin if your council has one. The ACT and NSW FOGO rules do not accept them.',
    sources: [
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/d/disposable-coffee-cups',
      },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'glass-bottles-and-jars',
    glass: true,
    aliases: ['glass bottle', 'jars', 'wine bottles', 'beer bottles'],
    name: 'Glass bottles and jars',
    bin: 'recycling',
    answer:
      'Glass bottles and jars go in the recycling bin, or in the purple-lid glass bin if your council has one. Put them in loose, not in a bag.',
    prepare: ['Empty and scrape them out', 'Take the lids off', 'Never bag them'],
    varies:
      'Many Victorian councils have a purple-lid glass bin; where you have one, all glass bottles and jars go in it and none go in the yellow bin. Drink bottles may earn a 10c refund through your state’s container deposit scheme.',
    sources: [
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/g/glass-bottles-and-jars',
      },
      {
        name: 'Surf Coast Shire: Glass-only bin',
        url: 'https://www.surfcoast.vic.gov.au/Property/Waste-and-recycling/Kerbside-bins/GLASS-only-bin',
      },
    ],
  },
  {
    slug: 'aluminium-cans',
    aliases: ['drink cans', 'soft drink cans', 'beer cans', 'aluminum cans'],
    name: 'Aluminium cans',
    bin: 'recycling',
    answer:
      'Aluminium and steel cans go in the recycling bin. Drink cans can also earn a 10c refund through your state’s container deposit scheme.',
    prepare: ['Empty them'],
    sources: [
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/m/metal-packaging',
      },
      {
        name: 'ACT Container Deposit Scheme',
        url: 'https://www.cityservices.act.gov.au/recycling-and-waste/drop-off/container-deposit-scheme',
      },
    ],
  },
  {
    slug: 'aerosol-cans',
    aliases: ['spray cans', 'deodorant cans', 'aerosols'],
    name: 'Aerosol cans',
    bin: 'recycling',
    answer:
      'Empty aerosol cans, like deodorant, fly spray and cooking oil spray, go in the recycling bin. Cans that are not empty go to a household chemical drop-off.',
    prepare: ['Use it until it is completely empty', 'Take the plastic lid off'],
    varies:
      'Gas cans for camping stoves and barbecues (butane or propane) are hazardous and do not go in any household bin.',
    dropOff: 'Part-full cans and camping gas cans go to a household hazardous waste drop-off.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/a/aerosol-cans' },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'nappies',
    aliases: ['diapers', 'disposable nappies'],
    name: 'Nappies',
    bin: 'general',
    answer:
      'Nappies go in the general waste bin, including ones sold as biodegradable or compostable.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/n/nappies' },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'food-scraps',
    organics: 'food',
    aliases: ['food waste', 'leftovers', 'fruit and vegetable scraps', 'vegie scraps'],
    name: 'Food scraps',
    bin: 'organics',
    answer:
      'If your council collects food in the lime-green FOGO bin, put food scraps there, including meat, bones and dairy. If your green bin is for garden waste only, food goes in the general waste bin.',
    prepare: [
      'Put them in loose, wrapped in newspaper, or in a certified compostable caddy liner (AS 4736)',
      'Never use plastic bags',
    ],
    varies:
      'Not every council has a FOGO service yet, and some green bins take garden waste only. Check what your green bin accepts before adding food.',
    sources: [
      {
        name: NSW_FOGO,
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/what-can-go-in-your-fogo-bin',
      },
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/f/food-waste' },
    ],
  },
  {
    slug: 'garden-waste',
    organics: 'garden',
    aliases: [
      'grass clippings',
      'leaves',
      'prunings',
      'green waste',
      'weeds',
      'branches',
      'tree prunings',
    ],
    name: 'Garden waste and grass clippings',
    bin: 'organics',
    answer:
      'Grass clippings, leaves, prunings and weeds go in the lime-green garden or FOGO bin. Do not put them in the recycling or general waste bin.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/g/garden-waste' },
      {
        name: NSW_FOGO,
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/what-can-go-in-your-fogo-bin',
      },
    ],
  },
  {
    slug: 'polystyrene',
    aliases: ['styrofoam', 'foam boxes', 'foam packaging', 'EPS'],
    name: 'Polystyrene',
    bin: 'general',
    answer:
      'Polystyrene does not go in the recycling bin. Break it up and put it in the general waste bin, unless there is a drop-off near you.',
    dropOff:
      'Some councils and drop-off centres take clean, rigid polystyrene packaging. When you buy something new, you can also ask the retailer to take the packaging away.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/p/polystyrene' },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'light-globes',
    aliases: ['light bulbs', 'globes', 'LED bulbs', 'fluorescent globes'],
    name: 'Light globes',
    bin: 'none',
    answer:
      'Light globes never go in the recycling bin. Fluorescent tubes and globes contain mercury, so take them to a drop-off point.',
    varies:
      'The ACT says old incandescent and halogen globes can be wrapped in paper and put in the general waste bin in small amounts.',
    dropOff:
      'Take globes and tubes to your council’s drop-off or a participating retailer, such as IKEA or Mitre 10.',
    sources: [
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/l/light-bulbsglobes',
      },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'mobile-phones',
    aliases: ['old phones', 'smartphones', 'phone'],
    name: 'Mobile phones',
    bin: 'none',
    answer:
      'Mobile phones do not go in any bin. Their batteries can start fires in trucks and recycling plants.',
    prepare: ['Back up and wipe your personal data first'],
    dropOff:
      'MobileMuster recycles any phone, battery, charger and accessory for free. Drop it at a collection point (including many Telstra, Optus, Vodafone and Officeworks stores) or post it free.',
    sources: [
      { name: RNY, url: 'https://recyclingnearyou.com.au/material/home/mobile-phones' },
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/m/mobile-phones-and-accessories',
      },
    ],
  },
  {
    slug: 'e-waste',
    aliases: [
      'electronics',
      'computers',
      'TVs',
      'laptops',
      'cables',
      'chargers',
      'headphones',
      'kettles',
      'toasters',
      'microwaves',
      'small appliances',
    ],
    name: 'E-waste (TVs, computers and electronics)',
    bin: 'none',
    answer:
      'TVs, computers and other electronics do not go in any household bin. Take them to an e-waste drop-off, where TVs and computers are recycled for free.',
    prepare: ['Take out batteries and printer cartridges', 'Wipe your personal data'],
    varies:
      'In Victoria it has been illegal since 2019 to put anything with a plug, battery or power cord in household rubbish. South Australia also bans e-waste from landfill.',
    dropOff:
      'The National Television and Computer Recycling Scheme takes TVs, computers and accessories for free at collection points across Australia.',
    sources: [
      { name: RNY, url: 'https://recyclingnearyou.com.au/material/home/computers' },
      { name: 'Victorian Government: E-waste ban', url: 'https://www.vic.gov.au/e-waste-ban' },
    ],
  },
  {
    slug: 'paint',
    aliases: ['paint tins', 'leftover paint'],
    name: 'Paint',
    bin: 'none',
    answer:
      'Paint does not go in any household bin, because its chemicals can pollute groundwater. Take leftover paint and its tins to a free Paintback drop-off.',
    varies: 'Brushes, rollers and trays go in the general waste bin.',
    dropOff:
      'Paintback has more than 165 free drop-off sites. The ACT accepts up to 100 litres per visit, in containers of 20 litres or less.',
    sources: [
      { name: RNY, url: 'https://recyclingnearyou.com.au/material/home/paint' },
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/p/paint' },
    ],
  },
  {
    slug: 'gas-bottles',
    aliases: ['LPG bottles', 'BBQ gas bottle', 'gas cylinders'],
    name: 'Gas bottles',
    bin: 'none',
    answer:
      'Gas bottles and cylinders never go in any household bin, even when empty. This includes helium balloon tanks and small cream chargers.',
    dropOff:
      'Swap empty barbecue bottles (up to 9 kg) for full ones at most service stations and hardware stores, or take them to a household hazardous waste drop-off. Return larger cylinders to your gas supplier.',
    sources: [
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/g/gas-bottles-and-cylinders',
      },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'clothes-and-textiles',
    aliases: ['clothes', 'old clothes', 'textiles', 'fabric', 'towels', 'sheets', 'linen'],
    name: 'Clothes and textiles',
    bin: 'none',
    answer:
      'Clothes and textiles never go in the recycling bin; recycling plants cannot process them. Donate wearable items, and put clothes that cannot be reused or recycled in the general waste bin.',
    dropOff:
      'Give good clothes to a charity shop (call first). Some retailers, such as H&M, take worn-out clothes of any brand, and Sheridan stores take old sheets and towels.',
    sources: [
      { name: RNY, url: 'https://recyclingnearyou.com.au/material/home/clothing' },
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/t/textiles' },
    ],
  },
  {
    slug: 'shredded-paper',
    aliases: ['shredding'],
    name: 'Shredded paper',
    bin: 'general',
    answer:
      'Shredded paper is too small to be sorted at most recycling plants, so it does not go loose in the recycling bin. Compost it, or put it in the general waste bin.',
    varies:
      'This differs a lot by council. South Australia asks for it in the green organics bin, inside a paper bag. Check your council\u2019s rule.',
    sources: [
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/s/shredded-paper2',
      },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'egg-cartons',
    aliases: ['egg carton', 'egg boxes'],
    name: 'Egg cartons',
    bin: 'recycling',
    answer: 'Cardboard egg cartons go in the recycling bin with other cardboard.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/cardboard' },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'milk-and-juice-cartons',
    aliases: ['milk cartons', 'juice boxes', 'Tetra Pak', 'liquid paperboard'],
    name: 'Milk and juice cartons',
    bin: 'recycling',
    answer:
      'Fresh milk and juice cartons go in the recycling bin in most council areas. Long-life (foil-lined) cartons are not accepted everywhere.',
    prepare: [
      'Empty them',
      'Remove plastic lids, spouts and straws (these go in general waste)',
      'Flatten and put them in loose',
    ],
    varies:
      'Some councils do not take long-life cartons; cut the top to check for a silver lining. Some small drink cartons, like juice poppers, earn a 10c refund through container deposit schemes, but which cartons count depends on your state.',
    sources: [
      { name: RNY, url: 'https://recyclingnearyou.com.au/material/home/cartons' },
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/d/drink-cartons-milk-cartons,-tetra-packs,-juice-poppers',
      },
    ],
  },
  {
    slug: 'plastic-bottles',
    aliases: ['water bottles', 'soft drink bottles', 'PET bottles', 'plastic containers'],
    name: 'Plastic bottles',
    bin: 'recycling',
    answer:
      'Plastic drink and milk bottles go in the recycling bin. Drink bottles can also earn a 10c refund through your state’s container deposit scheme.',
    prepare: ['Empty them', 'Follow your council’s rule on lids'],
    varies: 'Councils differ on whether lids stay on or come off; see bottle lids.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/m/milk-bottles' },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'bottle-lids',
    aliases: ['lids', 'caps', 'bottle caps', 'plastic lids'],
    name: 'Bottle lids',
    bin: 'general',
    answer:
      'Lids smaller than a credit card are too small to be sorted, so on their own they go in the general waste bin. Large lids can go loose in the recycling bin.',
    varies:
      'This is one of the biggest differences between councils. Some, like Inner West Council (NSW), ask you to leave lids on plastic bottles and screw metal lids back on jars. Others, like the ACT and Surf Coast (Vic), ask you to take them off. Check your council’s rule.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/l/lids' },
      {
        name: 'Inner West Council: Recycling',
        url: 'https://www.innerwest.nsw.gov.au/household-bins/recycling',
      },
    ],
  },
  {
    slug: 'takeaway-containers',
    aliases: ['takeaway boxes', 'plastic takeaway containers'],
    name: 'Plastic takeaway containers',
    bin: 'recycling',
    answer:
      'Rigid plastic takeaway containers go in the recycling bin once empty and dry. Foam (polystyrene) containers do not.',
    prepare: ['Scrape out the food', 'Make sure they are empty and dry'],
    varies:
      'The ACT accepts only plastic codes 1, 2, 3 and 5; codes 4, 6 and 7 go in general waste. Check the number on the base.',
    sources: [
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/p/plastic-food-containers',
      },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'aluminium-foil',
    aliases: ['foil', 'tin foil', 'alfoil', 'foil trays'],
    name: 'Aluminium foil',
    bin: 'recycling',
    answer:
      'Clean aluminium foil and foil trays go in the recycling bin. Scrunch foil into a ball at least the size of your fist so the machines can catch it.',
    prepare: ['Wipe off food', 'Collect foil and scrunch it into a fist-sized ball or bigger'],
    varies:
      'Dirty foil goes in general waste. Some councils ask for a tennis-ball-sized ball. Chip packets are not foil and go in general waste.',
    sources: [
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'Inner West Council: Recycling',
        url: 'https://www.innerwest.nsw.gov.au/household-bins/recycling',
      },
    ],
  },
  {
    slug: 'tissues-and-paper-towel',
    aliases: ['tissues', 'paper towels', 'serviettes', 'napkins'],
    name: 'Tissues and paper towel',
    bin: 'general',
    answer:
      'Used tissues, paper towel and napkins never go in the recycling bin. Put them in the general waste bin, or a home compost.',
    varies:
      'In South Australia most councils accept them in the green organics bin. NSW FOGO rules do not allow paper towel or serviettes in the FOGO bin.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/p/paper-towel' },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: NSW_FOGO,
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/what-can-go-in-your-fogo-bin',
      },
    ],
  },
  {
    slug: 'broken-glass-and-ceramics',
    aliases: ['broken glass', 'ceramics', 'crockery', 'plates', 'mugs'],
    name: 'Broken glass and ceramics (including drinking glasses)',
    bin: 'general',
    answer:
      'Drinking glasses, broken glass, crockery, Pyrex and ceramics go in the general waste bin, not the recycling or glass bin. They are made differently from bottle and jar glass and cannot be recycled with it.',
    prepare: ['Wrap broken pieces in newspaper so collectors do not get cut'],
    dropOff: 'Donate items in good condition to an op shop.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/ceramics' },
      {
        name: 'Surf Coast Shire: Glass-only bin',
        url: 'https://www.surfcoast.vic.gov.au/Property/Waste-and-recycling/Kerbside-bins/GLASS-only-bin',
      },
    ],
  },
  {
    slug: 'coffee-pods',
    aliases: ['Nespresso pods', 'coffee capsules', 'pods'],
    name: 'Coffee pods',
    bin: 'general',
    answer:
      'Coffee pods and capsules never go in the recycling bin; they are too small and made of mixed materials. Use a brand recycling program, or put them in the general waste bin.',
    dropOff:
      'Nespresso recycles aluminium capsules of any brand at its stores and collection points. TerraCycle runs free programs for some brands, such as L’OR, Moccona and NESCAFÉ Dolce Gusto.',
    sources: [
      { name: RNY, url: 'https://recyclingnearyou.com.au/material/home/coffee-capsules' },
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/coffee-podscapsules',
      },
    ],
  },
  {
    slug: 'medicines',
    aliases: ['medication', 'tablets', 'expired medicine', 'pills'],
    name: 'Medicines',
    bin: 'none',
    answer:
      'Take unwanted and out-of-date medicines to any community pharmacy for free, safe disposal. Never flush them or pour them down the sink.',
    dropOff:
      'Pharmacies collect them through the Return Unwanted Medicines (RUM) Project, funded by the Australian Government.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/m/medicines' },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'needles-and-sharps',
    aliases: ['syringes', 'sharps', 'needles', 'insulin needles'],
    name: 'Needles and sharps',
    bin: 'none',
    answer:
      'Used needles, syringes and lancets never go loose in any household bin or the recycling. Keep them in a puncture-proof container and take it to a sharps disposal point when full.',
    prepare: [
      'Use an approved sharps container from a pharmacy, or a strong screw-top plastic bottle',
    ],
    varies:
      'Rules differ between councils, so ask yours. The ACT does not allow sharps in any household bin, even inside a sealed container.',
    dropOff:
      'Public sharps bins are at hospitals, some pharmacies and medical centres, community health centres, and council toilets and parks.',
    sources: [
      {
        name: 'NSW Health: Community sharps',
        url: 'https://www.health.nsw.gov.au/community-sharps',
      },
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/s/syringes' },
    ],
  },
  {
    slug: 'dog-poo',
    aliases: ['dog poop', 'pet waste', 'dog waste', 'poo bags'],
    name: 'Dog poo',
    bin: 'general',
    answer: 'Dog poo goes in the general waste bin. It does not go in the recycling bin.',
    varies:
      'NSW FOGO rules ban pet poo, pet litter and poo bags from the FOGO bin because of germs. In South Australia, many councils accept dog poo in the green organics bin if it is loose, wrapped in newspaper or in a compostable bag.',
    sources: [
      {
        name: NSW_FOGO,
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/what-can-go-in-your-fogo-bin',
      },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'cooking-oil',
    aliases: ['used cooking oil', 'frying oil', 'fat'],
    name: 'Cooking oil',
    bin: 'general',
    answer:
      'Let small amounts of cooking oil cool, pour it into a container with a tight lid, and put it in the general waste bin. Never pour oil down the drain or into the recycling bin.',
    varies: 'South Australia allows very small amounts in the green organics bin.',
    dropOff:
      'Larger household amounts can go to a council drop-off; the ACT takes up to 20 litres free.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/cooking-oil' },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'bread-bags',
    aliases: ['bread bag', 'bread tags'],
    name: 'Bread bags',
    bin: 'none',
    answer:
      'Bread bags are soft plastic, so they do not go in the recycling bin. Take them to a supermarket soft plastics drop-off, or put them in general waste.',
    prepare: ['Shake out the crumbs', 'Remove the plastic bread tag (it goes in general waste)'],
    dropOff:
      'More than 700 Woolworths supermarkets collect bread bags with other clean soft plastics.',
    sources: [
      { name: RNY, url: 'https://recyclingnearyou.com.au/material/home/soft-plastics' },
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/s/soft-plastics' },
    ],
  },
  {
    slug: 'receipts',
    aliases: ['receipt', 'docket', 'thermal paper'],
    name: 'Receipts',
    bin: 'general',
    answer:
      'Most receipts are printed on thermal paper with chemicals that spoil paper recycling, so they go in the general waste bin. Ask for a digital receipt instead.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/p/paper' },
      {
        name: 'Glen Eira City Council',
        url: 'https://www.gleneira.vic.gov.au/services/rubbish-and-recycling/rubbish-or-recyclable-our-a-z-guide/receipts-thermal-paper',
      },
    ],
  },
  {
    slug: 'compostable-plastics',
    aliases: ['compostable bags', 'biodegradable bags', 'compostable packaging'],
    name: 'Compostable plastics (including biodegradable plastics)',
    bin: 'general',
    answer:
      'Compostable and biodegradable plastic bags, cups and packaging go in the general waste bin in most areas. They do not go in the recycling bin.',
    varies:
      'This differs by state. NSW allows only certified compostable kitchen caddy liners (AS 4736) in the FOGO bin, and no other compostable or biodegradable plastic. The ACT does not accept bioplastics in its FOGO bin. South Australia accepts items with the AS 4736 seedling logo in the green organics bin.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/b/bioplastic' },
      {
        name: NSW_FOGO,
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/what-can-go-in-your-fogo-bin',
      },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'plastic-toys',
    aliases: ['toys', 'old toys'],
    name: 'Plastic toys and hard plastics',
    bin: 'general',
    answer:
      'Plastic toys do not go in the recycling bin. Donate toys in good condition, and put broken ones in the general waste bin.',
    prepare: ['Take out any batteries first; toys with built-in batteries or cords are e-waste'],
    varies:
      'Hard plastic packaging such as tubs and containers is recyclable, but other hard plastic items are not accepted by most councils.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/t/toys' },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'mirrors-and-window-glass',
    aliases: ['mirror', 'window glass', 'glass panes'],
    name: 'Mirrors and window glass',
    bin: 'general',
    answer:
      'Mirrors and window glass cannot be recycled with bottles and jars. Small pieces go in the general waste bin, well wrapped; large panes go to your council’s drop-off.',
    prepare: ['Wrap broken glass in newspaper or cardboard'],
    dropOff:
      'Donate mirrors in good condition, or take large panes to your council tip or resource recovery centre (fees may apply).',
    sources: [
      {
        name: ACT,
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/g/glass-bottles-and-jars',
      },
      { name: SA, url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'wet-wipes',
    aliases: ['baby wipes', 'flushable wipes', 'wipes'],
    name: 'Wet wipes',
    bin: 'general',
    answer:
      'Used wet wipes go in the general waste bin. Never flush them, even ones labelled flushable.',
    sources: [
      { name: ACT, url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/w/wipes' },
    ],
  },
  {
    slug: 'container-deposit-scheme',
    aliases: ['10c refund', 'Return and Earn', 'Containers for Change', 'cash for cans'],
    name: 'Refundable drink containers',
    bin: 'recycling',
    answer:
      'Most drink cans, bottles and small cartons between 150 mL and 3 litres earn a 10c refund when you return them to a refund point. If you do not return them, they go in your recycling bin.',
    varies:
      'Every state and territory now has a scheme; the newest is Recycle Rewards in Tasmania, which started on 1 May 2025. Which containers count differs: WA added wine and spirit bottles from 1 July 2026, while the ACT still excludes plain milk, pure juice, cordial, wine and spirits.',
    dropOff:
      'Return containers empty to a refund point, depot or reverse vending machine. You can usually donate the refund to a charity.',
    sources: [
      { name: RNY, url: 'https://recyclingnearyou.com.au/material/home/cartons' },
      {
        name: 'ACT Container Deposit Scheme',
        url: 'https://www.cityservices.act.gov.au/recycling-and-waste/drop-off/container-deposit-scheme',
      },
      {
        name: 'WA Government: Container deposit scheme',
        url: 'https://www.wa.gov.au/service/building-utilities-and-essential-services/waste-management/container-deposit-scheme',
      },
      {
        name: 'Clarence City Council: Recycle Rewards launch',
        url: 'https://www.ccc.tas.gov.au/notice/recycle-rewards-launches-1-may-2025-cash-in-your-containers/',
      },
    ],
  },
  // Added 2026-12-13: packaging and Christmas.
  // Christmas
  {
    slug: 'wrapping-paper',
    name: 'Wrapping paper',
    bin: 'recycling',
    aliases: [
      'gift wrap',
      'Christmas wrapping paper',
      'foil wrapping paper',
      'glitter wrapping paper',
      'cellophane',
    ],
    answer:
      'Wrapping paper made only of paper goes in the recycling bin, even with a little sticky tape on it. Foil, metallic, glitter and plastic wrapping paper, and cellophane, go in the general waste bin.',
    prepare: [
      'Take off ribbons, bows and gift tags with string',
      'Keep good paper to reuse next year',
    ],
    varies:
      'If it does not tear easily, or has a shiny or silver backing, it is not paper. The ACT asks you to compost small ripped bits, because they are too small to be recycled.',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/w/wrapping-paper` },
      { name: SYD, url: SYD_URL },
      { name: PENRITH, url: PENRITH_URL },
    ],
  },
  {
    slug: 'christmas-trees',
    name: 'Real Christmas trees',
    bin: 'organics',
    organics: 'garden',
    aliases: [
      'Christmas tree',
      'real Christmas tree',
      'natural Christmas tree',
      'pine tree',
      'Xmas tree',
      'live Christmas tree',
    ],
    answer:
      'Real Christmas trees are garden waste. Cut them into pieces and put them in the green-lid garden or FOGO bin.',
    prepare: [
      'Take off all decorations, lights and tinsel',
      'Cut the tree into pieces so the lid still shuts',
      'Do not wrap it in plastic',
    ],
    varies:
      'Many councils also collect whole trees or run a drop-off day after Christmas, and mulch them. Some, like the City of Sydney, collect trees left beside the green bin. Check your council’s website.',
    sources: [
      { name: SYD, url: SYD_URL },
      { name: PENRITH, url: PENRITH_URL },
      { name: SA, url: SA_AZ },
    ],
  },
  {
    slug: 'artificial-christmas-trees',
    name: 'Artificial Christmas trees',
    bin: 'general',
    aliases: ['fake Christmas tree', 'plastic Christmas tree', 'artificial tree'],
    answer:
      'Artificial Christmas trees cannot be recycled. Donate or sell a tree in good condition. Otherwise cut it into smaller pieces for the general waste bin, or book a hard rubbish collection.',
    prepare: ['Take off decorations and lights'],
    varies:
      'Trees with built-in lights are e-waste and must not go in any household bin. Some councils, such as Glen Eira (Vic) and Penrith (NSW), suggest a hard rubbish or bulky waste collection instead of the bin.',
    dropOff: 'Op shops may take trees in good condition.',
    sources: [
      { name: SA, url: SA_AZ },
      { name: GE, url: `${GE_AZ}/christmas-trees-artificial` },
      { name: SYD, url: SYD_URL },
    ],
  },
  {
    slug: 'christmas-lights',
    name: 'Christmas lights (fairy lights)',
    bin: 'none',
    aliases: [
      'fairy lights',
      'Christmas lights',
      'string lights',
      'LED lights',
      'solar fairy lights',
      'Xmas lights',
    ],
    answer:
      'Christmas and fairy lights are e-waste, so they do not go in the recycling bin. Take broken lights to an e-waste drop-off.',
    prepare: ['Take out any batteries'],
    varies:
      'In Victoria it is illegal to put e-waste in any household bin. The ACT allows broken plug-in lights in the general waste bin if you bag them, but never lights with built-in batteries, such as solar or rechargeable ones.',
    dropOff:
      'Take them to your council’s e-waste drop-off or community recycling centre. Lights that still work can be donated or sold.',
    sources: [
      { name: GE, url: `${GE_AZ}/fairy-lights` },
      { name: SYD, url: SYD_URL },
      { name: ACT, url: `${ACT_ITEMS}/d/christmas-decorations,-lights-and-trees` },
    ],
  },
  {
    slug: 'tinsel-and-decorations',
    name: 'Tinsel and Christmas decorations',
    bin: 'general',
    aliases: ['tinsel', 'baubles', 'Christmas decorations', 'ornaments', 'Xmas decorations'],
    answer:
      'Tinsel, baubles and other Christmas decorations go in the general waste bin. They are made of mixed materials that cannot be separated, and tinsel tangles in sorting machines.',
    prepare: ['Keep decorations in good condition to reuse, or donate them'],
    varies:
      'Decorations made only of paper or cardboard, such as children’s craft, can go in the recycling bin. Anything with lights or batteries is e-waste.',
    dropOff: 'Op shops may take decorations in good condition.',
    sources: [
      { name: SA, url: SA_AZ },
      { name: GE, url: `${GE_AZ}/tinsel` },
      { name: PENRITH, url: PENRITH_URL },
    ],
  },
  {
    slug: 'christmas-crackers',
    name: 'Christmas crackers (bon bons)',
    bin: 'general',
    aliases: ['bon bons', 'bonbons', 'Christmas crackers', 'crackers', 'paper hats'],
    answer:
      'Whole Christmas crackers are mixed materials, so they go in the general waste bin. If you pull them apart, clean cardboard tubes and plain paper slips can go in the recycling bin.',
    prepare: [
      'Pull off ribbons and foil, and take out the plastic toy',
      'Put the ribbon, foil and toy in general waste, or keep the toy',
    ],
    sources: [
      {
        name: 'Planet Ark: Avoiding top Christmas waste culprits',
        url: 'https://planetark.com/newsroom/news/pa-pointers-avoiding-top-christmas-waste-culprits',
      },
      {
        name: 'Shoalhaven City Council: Christmas decorations',
        url: 'https://www.shoalhaven.nsw.gov.au/Home-and-property/Recycling-and-waste/A-Z-recycling-and-disposal-guide/Christmas-Decorations',
      },
    ],
  },
  {
    slug: 'greeting-cards',
    name: 'Greeting cards',
    bin: 'recycling',
    aliases: ['Christmas cards', 'birthday cards', 'cards', 'glitter cards', 'musical cards'],
    answer:
      'Plain paper greeting cards and their envelopes go in the recycling bin. Cards with glitter, foil, plastic or fabric on them go in the general waste bin.',
    varies:
      'Cards that play music or light up have small batteries and must not go in any bin. Take them to a battery or e-waste drop-off.',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/g/greeting-cards` },
      { name: SYD, url: SYD_URL },
    ],
  },
  {
    slug: 'ribbons-and-bows',
    name: 'Ribbons and bows',
    bin: 'general',
    aliases: ['ribbon', 'gift bows', 'bows', 'string', 'twine'],
    answer:
      'Ribbons, bows and string cannot be recycled. Keep them to reuse next year, or put them in the general waste bin.',
    prepare: ['Take them off wrapping paper, cards and gift bags before recycling the paper'],
    sources: [
      { name: PENRITH, url: PENRITH_URL },
      {
        name: 'Woollahra Council: How to recycle right these holidays',
        url: 'https://www.woollahra.nsw.gov.au/News/how-to-recycle-right-these-holidays',
      },
    ],
  },
  {
    slug: 'gift-bags',
    name: 'Gift bags',
    bin: 'recycling',
    aliases: ['gift bag', 'paper gift bag', 'present bag', 'Christmas bag'],
    answer:
      'Keep gift bags to use again. Paper gift bags can go in the recycling bin once you remove rope or ribbon handles. Plastic, foil or glitter bags go in the general waste bin.',
    prepare: ['Remove rope, string or ribbon handles and tags'],
    sources: [
      {
        name: 'Woollahra Council: How to recycle right these holidays',
        url: 'https://www.woollahra.nsw.gov.au/News/how-to-recycle-right-these-holidays',
      },
      { name: SYD, url: SYD_URL },
    ],
  },
  {
    slug: 'cardboard-boxes',
    name: 'Cardboard boxes and gift boxes',
    bin: 'recycling',
    aliases: ['cardboard', 'boxes', 'gift boxes', 'moving boxes', 'delivery boxes', 'shoe boxes'],
    answer:
      'Cardboard boxes, including gift and delivery boxes, go in the recycling bin. Flatten them and put them in loose.',
    prepare: [
      'Take out polystyrene, bubble wrap and plastic packaging',
      'Flatten or cut up boxes so the lid closes',
      'Do not fill boxes with other recycling',
    ],
    dropOff:
      'For large amounts, many councils run free cardboard drop-offs or bulk cardboard collections.',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/c/cardboard` },
      { name: GE, url: `${GE_AZ}/cardboard` },
    ],
  },
  {
    slug: 'bubble-wrap',
    name: 'Bubble wrap',
    bin: 'general',
    aliases: ['bubblewrap', 'air pillows', 'plastic packaging', 'padded bags'],
    answer:
      'Bubble wrap is a soft plastic, so it never goes in the recycling bin. Keep it to reuse, or put it in the general waste bin.',
    varies:
      'Some supermarkets collect clean soft plastics in store; check the list of accepted items before you take bubble wrap.',
    dropOff: 'Some Woolworths stores accept clean, dry household soft plastics (conditions apply).',
    sources: [
      { name: GE, url: `${GE_AZ}/bubble-wrap` },
      { name: SA, url: SA_AZ },
      { name: ACT, url: `${ACT_ITEMS}/s/soft-plastics` },
    ],
  },
  {
    slug: 'packing-peanuts',
    name: 'Packing peanuts and foam beads',
    bin: 'general',
    aliases: ['packing peanuts', 'foam peanuts', 'foam beads', 'bean bag balls'],
    answer:
      'Packing peanuts and foam beads are polystyrene and cannot be recycled. Put them in a tied bag in the general waste bin so they do not blow away as litter.',
    dropOff: 'When something is delivered, you can ask the retailer to take the packaging away.',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/p/polystyrene` },
      { name: PENRITH, url: PENRITH_URL },
    ],
  },
  // Paper and packaging
  {
    slug: 'newspapers-and-magazines',
    name: 'Newspapers and magazines',
    bin: 'recycling',
    aliases: ['newspaper', 'magazines', 'junk mail', 'catalogues', 'brochures'],
    answer: 'Newspapers, magazines, catalogues and junk mail go in the recycling bin.',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/b/books,-newspapers,-comics,-magazines,-pamphlets` },
      { name: SA, url: SA_AZ },
      { name: GE, url: `${GE_AZ}/newspaper` },
    ],
  },
  {
    slug: 'envelopes',
    name: 'Envelopes',
    bin: 'recycling',
    aliases: ['envelope', 'window envelopes', 'padded envelopes', 'mail'],
    answer:
      'Paper envelopes go in the recycling bin, including ones with a plastic window. You do not need to remove the window.',
    varies:
      'Padded envelopes lined with bubble wrap, and plastic post satchels such as Express Post packs, go in the general waste bin. Envelopes padded with paper can be recycled.',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/e/envelopes` },
      { name: GE, url: `${GE_AZ}/envelopes` },
    ],
  },
  {
    slug: 'paper-bags',
    name: 'Paper bags',
    bin: 'recycling',
    aliases: ['paper bag', 'brown paper bag', 'shopping bag', 'mushroom bags'],
    answer:
      'Clean paper bags go in the recycling bin. Bags with a wax or plastic lining go in the general waste bin.',
    varies:
      'In South Australia, food-soiled paper bags can go in the green organics bin. NSW FOGO rules do not allow paper bags in the FOGO bin.',
    sources: [
      { name: GE, url: `${GE_AZ}/paper-bags` },
      { name: SA, url: SA_AZ },
      { name: NSW_FOGO, url: NSW_FOGO_URL },
    ],
  },
  {
    slug: 'books',
    name: 'Books',
    bin: 'recycling',
    aliases: ['old books', 'paperbacks', 'textbooks', 'phone books', 'hardcover books'],
    answer: 'Donate books in good condition. Books that cannot be reused go in the recycling bin.',
    prepare: ['Remove hard spines and plastic covers (they go in general waste)'],
    dropOff: 'Op shops, Lifeline and street libraries take books in good condition.',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/b/books,-newspapers,-comics,-magazines,-pamphlets` },
      { name: GE, url: `${GE_AZ}/books` },
    ],
  },
  {
    slug: 'chip-packets',
    name: 'Chip packets',
    bin: 'general',
    aliases: ['chip packet', 'crisp packets', 'chip bags', 'snack wrappers', 'lolly wrappers'],
    answer:
      'Chip packets are soft plastic, often lined with foil, so they never go in the recycling bin. Put them in the general waste bin.',
    varies:
      'They are not aluminium foil, so do not add them to your foil ball. Some supermarket soft plastics drop-offs accept them; check the accepted items list first.',
    dropOff: 'Some Woolworths stores accept clean, dry household soft plastics (conditions apply).',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/s/soft-plastics` },
      { name: GE, url: `${GE_AZ}/soft-plastics` },
    ],
  },
  {
    slug: 'cling-wrap',
    name: 'Cling wrap',
    bin: 'general',
    aliases: ['cling film', 'Glad Wrap', 'plastic wrap', 'GladWrap'],
    answer:
      'Cling wrap is a soft plastic, so it goes in the general waste bin, never the recycling bin.',
    varies:
      'Clean aluminium foil is a recyclable alternative: wipe it clean and scrunch it into a ball for the recycling bin.',
    sources: [
      { name: GE, url: `${GE_AZ}/cling-wrap` },
      { name: ACT, url: `${ACT_ITEMS}/s/soft-plastics` },
    ],
  },
  {
    slug: 'plastic-straws',
    name: 'Straws',
    bin: 'general',
    aliases: ['plastic straws', 'paper straws', 'drinking straws', 'straw'],
    answer:
      'Straws are too small to be sorted, so they go in the general waste bin, never the recycling bin. This includes paper straws.',
    varies:
      'In South Australia, paper and other compostable straws can go in the green organics bin. Single-use plastic straws are banned from sale in several states, with exemptions for people who need them.',
    sources: [
      { name: GE, url: `${GE_AZ}/straws` },
      { name: SA, url: SA_AZ },
      { name: ACT, url: `${ACT_ITEMS}/s/straws` },
    ],
  },
  {
    slug: 'plastic-cutlery',
    name: 'Plastic cutlery',
    bin: 'general',
    aliases: [
      'plastic forks',
      'plastic spoons',
      'plastic knives',
      'disposable cutlery',
      'takeaway cutlery',
    ],
    answer:
      'Plastic cutlery goes in the general waste bin. It is too small and falls through the machines at recycling plants.',
    varies:
      'Glen Eira (Vic) puts all single-use cutlery in general waste, including bamboo and compostable cutlery. Single-use plastic cutlery is banned from sale in the ACT and NSW.',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/c/cutlery-plastic` },
      { name: SA, url: SA_AZ },
      { name: GE, url: `${GE_AZ}/disposable-cutlery` },
    ],
  },
  {
    slug: 'meat-trays',
    name: 'Meat trays',
    bin: 'recycling',
    aliases: [
      'meat tray',
      'plastic meat trays',
      'foam meat trays',
      'black plastic trays',
      'soaker pads',
    ],
    answer:
      'Clean, rigid plastic meat trays go in the recycling bin. Foam (polystyrene) trays, the absorbent pad and the plastic film go in the general waste bin.',
    prepare: ['Remove the absorbent pad and plastic film', 'Rinse or wipe the tray clean'],
    varies:
      'The ACT accepts only plastic codes 1, 2, 3 and 5; trays marked 4, 6 or 7 go in general waste. Check the number on the base.',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/m/meat-trays` },
      { name: SA, url: SA_AZ },
      { name: GE, url: `${GE_AZ}/meat-trays` },
    ],
  },
  {
    slug: 'toothpaste-tubes',
    name: 'Toothpaste tubes',
    bin: 'general',
    aliases: ['toothpaste', 'squeeze tubes', 'sunscreen tubes', 'cosmetic tubes'],
    answer:
      'Toothpaste tubes are made of mixed materials, so they go in the general waste bin. The cardboard box goes in the recycling bin.',
    sources: [
      { name: GE, url: `${GE_AZ}/toiletries` },
      { name: ACT, url: `${ACT_ITEMS}/c/cosmetic-tubes` },
    ],
  },
  {
    slug: 'blister-packs',
    name: 'Blister packs',
    bin: 'general',
    aliases: [
      'blister packs',
      'pill packets',
      'medicine packets',
      'tablet packaging',
      'Pharmacycle',
    ],
    answer:
      'Empty blister packs mix foil and plastic, so they do not go in the recycling bin. Drop them at a Pharmacycle collection point, or put them in the general waste bin.',
    varies:
      'The ACT says packs made entirely of aluminium and larger than a credit card can go in the recycling bin. Packs that still have medicine in them go back to a pharmacy.',
    dropOff:
      'Pharmacycle takes empty blister packs at all Chemist Warehouse stores and some other pharmacies.',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/m/medicine-packets-empty` },
      { name: SA, url: SA_AZ },
      { name: GE, url: `${GE_AZ}/blister-packs` },
    ],
  },
  {
    slug: 'squeeze-pouches',
    name: 'Squeeze pouches (baby food and yoghurt)',
    bin: 'general',
    aliases: [
      'baby food pouches',
      'squeeze pouches',
      'yoghurt pouches',
      'food pouches',
      'kids pouches',
    ],
    answer:
      'Squeeze pouches for baby food and yoghurt go in the general waste bin. They are layered soft plastic and cannot be recycled at home.',
    sources: [
      { name: GE, url: `${GE_AZ}/squeeze-pouches` },
      { name: ACT, url: `${ACT_ITEMS}/s/soft-plastics` },
    ],
  },
  {
    slug: 'pet-food-pouches',
    name: 'Pet food pouches',
    bin: 'general',
    aliases: ['cat food pouches', 'dog food pouches', 'pet food sachets', 'pet food bags'],
    answer:
      'Pet food pouches and bags are soft plastic, so they do not go in the recycling bin. Use a pet food recycling program, or put them in the general waste bin.',
    varies: 'Pet food tins are different: they go in the recycling bin.',
    dropOff:
      'The Royal Canin Recycling Program takes pet food bags and pouches at participating pet shops and vet clinics.',
    sources: [{ name: ACT, url: `${ACT_ITEMS}/s/soft-plastics` }],
  },
  {
    slug: 'steel-cans',
    name: 'Steel cans (tin cans)',
    bin: 'recycling',
    aliases: ['tin cans', 'tins', 'food tins', 'pet food tins', 'baked bean cans', 'biscuit tins'],
    answer:
      'Empty steel food tins, such as baked bean, tuna and pet food cans, go in the recycling bin.',
    prepare: [
      'Empty and rinse them',
      'Push the lid inside the can and squeeze the top shut so it does not fall out',
    ],
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/s/steel-cans` },
      { name: GE, url: `${GE_AZ}/metal-cans` },
      { name: SA, url: SA_AZ },
    ],
  },
  {
    slug: 'plastic-plant-pots',
    name: 'Plastic plant pots',
    bin: 'general',
    aliases: ['plant pots', 'pot plants', 'seedling pots', 'punnets', 'nursery pots'],
    answer:
      'Most councils do not take plastic plant pots in the recycling bin. Reuse or give them away, return them to Bunnings, or put broken ones in the general waste bin.',
    varies:
      'South Australia accepts plastic flower pots and trays in the yellow recycling bin. Terracotta, ceramic and concrete pots never go in the recycling bin.',
    dropOff:
      'Participating Bunnings stores take back polypropylene (PP5) plant pots, stakes and labels for reuse or recycling.',
    sources: [
      { name: ACT, url: `${ACT_ITEMS}/p/plant-pots` },
      { name: GE, url: `${GE_AZ}/plant-pots-plastic` },
      { name: SA, url: SA_AZ },
    ],
  },
  {
    slug: 'paper-cups',
    name: 'Paper cups',
    bin: 'general',
    aliases: ['paper cups', 'party cups', 'disposable cups', 'water cooler cups'],
    answer:
      'Paper cups have a waterproof plastic or wax lining that cannot be separated, so they go in the general waste bin, not the recycling bin.',
    varies:
      'In South Australia, cups certified compostable (AS 4736 logo) can go in the green organics bin. The ACT and NSW FOGO rules do not accept them.',
    sources: [
      { name: SA, url: SA_AZ },
      { name: ACT, url: `${ACT_ITEMS}/d/disposable-coffee-cups` },
      { name: NSW_FOGO, url: NSW_FOGO_URL },
    ],
  },
  {
    slug: 'baking-paper',
    name: 'Baking paper',
    bin: 'general',
    aliases: [
      'baking paper',
      'parchment paper',
      'greaseproof paper',
      'waxed paper',
      'muffin cases',
    ],
    answer:
      'Used baking paper goes in the general waste bin. It is coated, so it cannot be recycled with other paper.',
    varies:
      'In South Australia, baking paper certified compostable (AS 4736 logo on the box) can go in the green organics bin. NSW FOGO rules do not allow any baking paper.',
    sources: [
      { name: SA, url: SA_AZ },
      { name: NSW_FOGO, url: NSW_FOGO_URL },
      { name: ACT, url: `${ACT_ITEMS}/p/paper` },
    ],
  },
  // Added 2026-12-13: kitchen, bathroom, hazardous and bulky.
  // Kitchen and food
  {
    slug: 'tea-bags',
    name: 'Tea bags',
    bin: 'general',
    aliases: ['tea bag', 'teabags', 'tea leaves', 'used tea'],
    answer:
      'Tea bags go in the general waste bin. Many are made with plastic and have staples, so they cannot be composted. Loose tea leaves can go in a FOGO bin.',
    prepare: ['Tip loose leaves into the FOGO bin or home compost'],
    varies:
      'The ACT says plastic-free tea bags can go in a home compost. FOGO rules differ between councils, so check yours.',
    sources: [
      {
        name: 'NSW EPA: FOGO frequently asked questions',
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/FOGO-information-for-households/FOGO-frequently-asked-questions',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/t/tea-bags',
      },
    ],
  },
  {
    slug: 'coffee-grounds',
    name: 'Coffee grounds',
    bin: 'organics',
    organics: 'food',
    aliases: ['coffee grinds', 'used coffee', 'espresso grounds', 'coffee'],
    answer:
      'Used coffee grounds go in the food and garden organics (FOGO) bin. If you do not have one, compost them at home or put them in the general waste bin.',
    varies:
      'Coffee grounds cannot go in a green bin that takes garden waste only, as in the ACT. Check whether your green bin accepts food.',
    sources: [
      {
        name: 'NSW EPA: FOGO frequently asked questions',
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/FOGO-information-for-households/FOGO-frequently-asked-questions',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/coffee-grounds',
      },
    ],
  },
  {
    slug: 'eggshells',
    name: 'Eggshells',
    bin: 'organics',
    organics: 'food',
    aliases: ['egg shells', 'eggshell', 'egg shell'],
    answer:
      'Eggshells are food scraps, so they go in the FOGO bin or your home compost. If you have neither, put them in the general waste bin.',
    varies:
      'Food scraps cannot go in a green bin that takes garden waste only. Check whether your council has a FOGO service.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/food',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/f/food-waste',
      },
    ],
  },
  {
    slug: 'meat-and-bones',
    name: 'Meat, bones and seafood',
    bin: 'organics',
    organics: 'food',
    aliases: [
      'bones',
      'meat scraps',
      'chicken bones',
      'fish scraps',
      'seafood shells',
      'prawn shells',
    ],
    answer:
      'Leftover meat, bones and seafood go in the FOGO bin, where they are commercially composted. If you do not have a FOGO bin, put them in the general waste bin.',
    prepare: [
      'Wrap them in newspaper or use your council’s compostable liner',
      'Never use plastic bags',
    ],
    varies:
      'Do not put meat or bones in a home compost or worm farm, as they attract pests. Food cannot go in a green bin that takes garden waste only.',
    sources: [
      {
        name: 'Recycle Right WA: 3-bin FOGO',
        url: 'https://recycleright.wa.gov.au/which-3-bin-fogo/',
      },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/food',
      },
    ],
  },
  {
    slug: 'corks',
    name: 'Wine corks',
    bin: 'general',
    aliases: ['cork', 'wine cork', 'champagne cork', 'bottle cork', 'synthetic cork'],
    answer:
      'Corks do not go in the recycling bin. Natural corks can be recycled at a drop-off point; plastic (synthetic) corks go in the general waste bin.',
    prepare: ['Remove any wire or foil'],
    varies:
      'Natural cork can go in a home compost, but not in your green bin unless your council says so. Plastic corks cannot be recycled anywhere in Australia.',
    dropOff:
      'Natural corks can go in ReCork pilot program collection units at participating Dan Murphy’s stores in the ACT, NSW, SA, Queensland, Tasmania and Victoria. Schools may want them for craft.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/corks',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/cork',
      },
    ],
  },
  {
    slug: 'drinking-glasses-and-pyrex',
    name: 'Drinking glasses and Pyrex',
    bin: 'general',
    aliases: [
      'drinking glass',
      'wine glass',
      'Pyrex',
      'glass cookware',
      'ovenproof glass',
      'glassware',
    ],
    answer:
      'Drinking glasses, wine glasses and ovenproof glass like Pyrex never go in the recycling bin. They are heat-treated, so recycling plants cannot process them with bottles and jars. Wrap broken ones in paper and put them in the general waste bin.',
    prepare: ['Wrap them in paper so no one is cut'],
    dropOff: 'Donate, sell or give away glassware that is still in good condition.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/g/glass-bottles-and-jars',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
    ],
  },
  {
    slug: 'pots-and-pans',
    name: 'Pots and pans',
    bin: 'none',
    aliases: ['saucepan', 'frying pan', 'fry pan', 'baking tray', 'cookware', 'kitchenware'],
    answer:
      'Pots, pans and baking trays do not go in the recycling bin, which only takes metal packaging like cans. Give usable ones away, or take them to a scrap metal drop-off.',
    varies:
      'If you cannot reuse or recycle them, the ACT says broken items can go in the general waste bin as a last resort.',
    dropOff:
      'Many councils take scrap metal for free at their drop-off centres, and scrap metal dealers accept it too.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/p/pots-and-pans',
      },
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/scrap-metals',
      },
    ],
  },
  {
    slug: 'cutlery-and-scrap-metal',
    name: 'Cutlery and scrap metal',
    bin: 'none',
    aliases: [
      'cutlery',
      'knives and forks',
      'scrap metal',
      'screws',
      'metal offcuts',
      'old tools',
      'keys',
    ],
    answer:
      'Metal cutlery and other scrap metal do not go in the recycling bin, which only takes metal packaging like cans and foil. Give usable items away, or take them to a scrap metal drop-off.',
    prepare: ['Put small pieces like screws and bolts in a metal tin before dropping them off'],
    varies:
      'Very small bits of metal, such as hinges, can go in the general waste bin. Many councils collect larger metal items in a bulky waste collection.',
    dropOff:
      'Many councils take scrap metal for free at their drop-off centres, and scrap metal dealers accept it too.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/scrap-metals',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/m/metal',
      },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
    ],
  },

  // Bathroom and personal
  {
    slug: 'toothbrushes',
    name: 'Toothbrushes and floss',
    bin: 'general',
    aliases: ['toothbrush', 'dental floss', 'electric toothbrush', 'toothbrush heads'],
    answer:
      'Plastic toothbrushes, toothpaste tubes and floss go in the general waste bin, never the recycling bin. They are made of mixed materials that cannot be separated.',
    varies:
      'Electric toothbrushes have batteries inside, so they never go in any bin. Take out the battery if you can, or take the whole brush to a hazardous waste or embedded battery drop-off.',
    dropOff:
      'Specialty programs, such as TerraCycle, take toothbrushes, toothpaste tubes and floss containers at free drop-off points.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/d/dental-products',
      },
      {
        name: 'NSW EPA: Embedded batteries',
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/embedded-batteries',
      },
    ],
  },
  {
    slug: 'cosmetics',
    name: 'Make-up and cosmetic containers',
    bin: 'general',
    aliases: ['makeup', 'make-up', 'lipstick', 'mascara', 'sunscreen tube', 'compact'],
    answer:
      'Most make-up containers, like lipsticks, mascara, compacts and squeezy tubes, go in the general waste bin. They are made of mixed materials that recycling plants cannot sort.',
    varies:
      'Empty plain bottles, such as shampoo bottles, and empty aerosols can go in the recycling bin. The ACT also accepts empty glass tubs larger than a credit card, with the lid off.',
    dropOff:
      'Some pharmacies and beauty retailers collect empty make-up containers for recycling, for example through TerraCycle.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/cosmetic-tubes',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'hair',
    name: 'Hair and pet fur',
    bin: 'general',
    aliases: ['human hair', 'pet hair', 'dog hair', 'fur', 'hair clippings'],
    answer:
      'Hair and pet fur go in the general waste bin. You can also put them in a home compost or worm farm.',
    varies: 'The ACT says hair must not go in the recycling, garden or FOGO bin.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/h/hair',
      },
    ],
  },
  {
    slug: 'spectacles',
    name: 'Glasses (spectacles and sunglasses)',
    bin: 'none',
    aliases: ['glasses', 'eyeglasses', 'reading glasses', 'sunglasses', 'prescription glasses'],
    answer:
      'Glasses never go in the recycling bin. Donate glasses in good condition. Broken ones can be recycled at a drop-off, or put in the general waste bin.',
    dropOff:
      'Lions Recycle for Sight collects glasses in good condition at Specsavers and HCF Eyecare stores. Opticycle recycles broken glasses and contact lenses at Specsavers stores.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/glasses',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/g/glassesspectacles',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'cotton-buds',
    name: 'Cotton buds and cotton balls',
    bin: 'general',
    aliases: ['cotton bud', 'Q-tips', 'cotton tips', 'cotton swabs', 'cotton balls', 'cotton wool'],
    answer:
      'Used cotton buds and cotton balls go in the general waste bin. They cannot be recycled.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/n/not-recyclable',
      },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
    ],
  },
  {
    slug: 'sanitary-products',
    name: 'Pads and tampons',
    bin: 'general',
    aliases: [
      'sanitary products',
      'tampons',
      'pads',
      'sanitary pads',
      'period products',
      'panty liners',
      'incontinence pads',
    ],
    answer:
      'Used pads, tampons, panty liners and incontinence pads go in the general waste bin. Never flush them, even if the pack says flushable.',
    prepare: ['Wrap them before putting them in the bin'],
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/s/sanitary-products',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },

  // Hazardous and special
  {
    slug: 'vapes',
    name: 'Vapes and e-cigarettes',
    bin: 'none',
    aliases: ['vape', 'e-cigarette', 'e-cig', 'vape pen', 'disposable vape', 'vapes'],
    answer:
      'Vapes never go in any household bin. Their lithium batteries can explode and start fires in garbage trucks and recycling plants.',
    prepare: [
      'Never try to take the battery out of a single-use vape',
      'If your vape has an easily removable battery, take it out and recycle it at a battery drop-off',
    ],
    varies:
      'Drop-off options differ by state and council. The B-cycle battery program does not take single-use vapes.',
    dropOff:
      'Take vapes to your council’s hazardous waste drop-off. In NSW, Household Chemical CleanOut events and some Community Recycling Centres accept them; in the ACT, the Mugga Lane and Mitchell Resource Management Centres do. The pods and e-liquid from refillable vapes can go to pharmacies in the Return Unwanted Medicines program (call first).',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/vapes',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/cigarette-butts',
      },
      {
        name: 'NSW EPA: Household Chemical CleanOut',
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/household-chemical-cleanout',
      },
    ],
  },
  {
    slug: 'car-batteries',
    name: 'Car batteries',
    bin: 'none',
    aliases: [
      'car battery',
      'lead acid battery',
      'motorbike battery',
      'boat battery',
      'vehicle battery',
    ],
    answer:
      'Car batteries never go in any household bin. They contain lead and sulphuric acid, which are hazardous. They can be recycled for free.',
    dropOff:
      'Most car workshops, scrap metal dealers and service stations take old car batteries, and so do many battery retailers when you buy a new one. Council chemical drop-offs, such as NSW Community Recycling Centres, also accept them.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/lead-acid-batteries',
      },
      {
        name: 'NSW EPA: Household Chemical CleanOut',
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/household-chemical-cleanout',
      },
    ],
  },
  {
    slug: 'motor-oil',
    name: 'Motor oil',
    bin: 'none',
    aliases: ['engine oil', 'sump oil', 'car oil', 'used oil', 'oil change'],
    answer:
      'Used motor oil never goes in any bin, down the drain or on the ground. Just one litre can pollute a million litres of water. It can be cleaned and reused.',
    prepare: ['Pour it into an empty oil container with a lid', 'Do not mix anything into it'],
    dropOff:
      'Many council drop-off centres and transfer stations take used motor oil, often for free. Selected Supercheap Auto stores also take it (limits apply). Call ahead to check.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/motor-oil',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/m/motor-oil',
      },
    ],
  },
  {
    slug: 'tyres',
    name: 'Tyres',
    bin: 'none',
    aliases: ['tyre', 'tires', 'car tyres', 'old tyres', 'truck tyres'],
    answer:
      'Car and truck tyres never go in household bins. Leave old tyres with the retailer when you buy new ones, or take them to a drop-off.',
    varies:
      'Bicycle tyres are not part of tyre recycling programs; the ACT says they can go in the general waste bin.',
    dropOff:
      'Retailers and mechanics accredited by Tyre Stewardship Australia send old tyres for recycling. Council drop-off centres take spare tyres, usually for a fee.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/tyres',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/t/tyres',
      },
    ],
  },
  {
    slug: 'pool-and-garden-chemicals',
    name: 'Pool and garden chemicals',
    bin: 'none',
    aliases: [
      'pool chlorine',
      'pool chemicals',
      'weed killer',
      'pesticides',
      'herbicide',
      'fertiliser',
    ],
    answer:
      'Pool chemicals, weed killers, pesticides and other household chemicals never go in any household bin or down the drain. Take them to a free household chemical drop-off.',
    prepare: [
      'Never mix chemicals together',
      'Keep them in their original, sealed containers',
      'Label any unknown chemical “unknown”',
    ],
    dropOff:
      'Free household chemical drop-offs include NSW Household Chemical CleanOut events and Community Recycling Centres, the ACT’s resource management centres and South Australia’s household hazardous waste depots. NSW and the ACT accept up to 20 litres at a time.',
    sources: [
      {
        name: 'NSW EPA: Household Chemical CleanOut',
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/household-chemical-cleanout',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/chemicals',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'fire-extinguishers',
    name: 'Fire extinguishers',
    bin: 'none',
    aliases: ['fire extinguisher', 'extinguisher', 'fire blanket extinguisher'],
    answer:
      'Fire extinguishers never go in any household bin. They are hazardous waste and go to a household chemical drop-off.',
    varies:
      'In South Australia, old yellow halon extinguishers can be handed in at any fire station; fire stations do not take other types.',
    dropOff:
      'NSW Community Recycling Centres and Household Chemical CleanOut events, the ACT’s resource management centres (up to 10 free) and SA’s household hazardous waste depots take them for free.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/f/fire-extinguishers',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'NSW EPA: Household Chemical CleanOut',
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/household-chemical-cleanout',
      },
    ],
  },
  {
    slug: 'smoke-alarms',
    name: 'Smoke alarms',
    bin: 'general',
    aliases: ['smoke alarm', 'smoke detector', 'smoke detectors', 'fire alarm'],
    answer:
      'In most states, household smoke alarms can go in the general waste bin. Take the battery out first, and never pull the alarm apart, because it may hold a tiny amount of radioactive material.',
    prepare: [
      'Take the battery out and recycle it at a battery drop-off',
      'Do not take the alarm apart',
    ],
    varies:
      'This differs by state. Victoria and South Australia allow whole alarms in the general waste bin (SA allows up to 2 a week). The ACT and some NSW councils, such as Penrith, say they must not go in any household bin; take them to a drop-off instead.',
    dropOff:
      'NSW Community Recycling Centres and Household Chemical CleanOut events, and the ACT’s Mugga Lane and Mitchell Resource Management Centres, take smoke alarms for free.',
    sources: [
      {
        name: 'Victorian Department of Health: Domestic smoke detectors',
        url: 'https://www.health.vic.gov.au/radiation/domestic-smoke-detectors',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/s/smoke-alarms',
      },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
    ],
  },
  {
    slug: 'printer-cartridges',
    name: 'Printer cartridges',
    bin: 'none',
    aliases: ['ink cartridge', 'toner cartridge', 'printer ink', 'toner', 'inkjet cartridge'],
    answer:
      'Printer cartridges do not go in the recycling or general waste bin. Recycle them for free through Cartridges 4 Planet Ark.',
    dropOff:
      'Drop empty inkjet and laser cartridges and toner bottles at any Officeworks, or at participating Australia Post, Harvey Norman, The Good Guys, JB Hi-Fi, Office National and Office Products Depot stores. There are more than 1,600 drop-off points.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/cartridges',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/i/ink-cartridges',
      },
    ],
  },
  {
    slug: 'fluorescent-tubes',
    name: 'Fluorescent tubes and CFL globes',
    bin: 'none',
    aliases: [
      'fluoro tube',
      'fluorescent light',
      'CFL',
      'energy saving globe',
      'fluorescent globe',
    ],
    answer:
      'Fluorescent tubes and compact fluorescent (CFL) globes never go in the recycling or general waste bin. They contain mercury, so take them to a drop-off.',
    dropOff:
      'Many councils take fluorescent tubes and globes at their drop-off centres, including NSW Community Recycling Centres and Household Chemical CleanOut events, and the ACT’s resource management centres (up to 10). In SA, Mitre 10 and IKEA take household globes.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/fluorescent-lights',
      },
      {
        name: 'NSW EPA: Household Chemical CleanOut',
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/household-chemical-cleanout',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'x-ray-films',
    name: 'X-ray films',
    bin: 'none',
    aliases: ['x-ray', 'x-rays', 'xray', 'medical imaging film', 'scans'],
    answer:
      'Old x-ray films do not go in the recycling or general waste bin. They contain silver that can be recovered, so take them to a drop-off.',
    prepare: ['Remove your personal information from them first'],
    dropOff:
      'The ACT’s Mugga Lane and Mitchell Resource Management Centres have x-ray recycling bins, and SA residents can take them to Ecocycle in Gillman. Elsewhere, check with your council.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/x/x-rays',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/x-rays',
      },
    ],
  },
  {
    slug: 'asbestos',
    name: 'Asbestos and fibro',
    bin: 'none',
    aliases: ['fibro', 'asbestos sheeting', 'asbestos cement'],
    answer:
      'Asbestos never goes in any bin, skip or bulky waste collection. Breathing in its fibres can cause fatal disease. It can only be disposed of at licensed facilities.',
    prepare: [
      'Do not break, cut, drill or sand anything that may contain asbestos',
      'Use a licensed asbestos removalist where possible (it is required by law in the ACT)',
      'Packed asbestos must be wrapped in two layers of plastic at least 0.2 mm thick',
    ],
    varies:
      'Rules on who can remove asbestos and how much a household can drop off differ by state. In the ACT, a licensed removalist must remove it from your home.',
    dropOff:
      'Only certain landfills accept asbestos, and most need a booking. Contact your council or state work safety regulator first.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/asbestos',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/a/asbestos',
      },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
    ],
  },

  // Bulky and garden
  {
    slug: 'mattresses',
    name: 'Mattresses',
    bin: 'none',
    aliases: ['mattress', 'old mattress', 'ensemble base', 'bed base'],
    answer:
      'Mattresses do not go in any household bin. Recycle them through a mattress recycler or your council’s bulky waste collection; their springs, foam and timber can be reused.',
    dropOff:
      'Ask the retailer to take your old mattress when you buy a new one. Mattress recyclers, such as Soft Landing, usually charge a small fee. Many councils collect mattresses in bulky or hard waste collections.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/mattresses',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/m/mattresses',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'furniture',
    name: 'Furniture',
    bin: 'none',
    aliases: ['couch', 'sofa', 'table', 'chairs', 'wardrobe', 'bulky waste'],
    answer:
      'Furniture does not go in any household bin. Sell or donate pieces in good condition, and book a council bulky waste collection for the rest.',
    varies:
      'Never leave furniture in public places or outside a charity: that is illegal dumping, and fines apply.',
    dropOff:
      'Most councils run a bulky or hard waste collection. Metal furniture can go to scrap metal recyclers.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/f/furniture-metal,-plastic-and-wood',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
    ],
  },
  {
    slug: 'fridges-and-whitegoods',
    name: 'Fridges and whitegoods',
    bin: 'none',
    aliases: ['fridge', 'freezer', 'washing machine', 'dishwasher', 'dryer', 'whitegoods'],
    answer:
      'Fridges, freezers, washing machines and other whitegoods do not go in any household bin. Fridges and freezers must have their refrigerant gas removed, so they need to go to a recycler.',
    prepare: ['Take the doors off fridges and freezers left out for collection'],
    dropOff:
      'Sell or donate working appliances. Many councils collect whitegoods in a bulky waste collection or take them at their drop-off centres, and some retailers take the old one when they deliver a new one.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/whitegoods',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/f/fridges-and-freezers',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'timber',
    name: 'Timber and building waste',
    bin: 'none',
    aliases: ['wood', 'timber offcuts', 'treated timber', 'fence palings', 'MDF', 'building waste'],
    answer:
      'Timber, fencing and other building waste do not go in household bins. Give away reusable timber, or take it to a council drop-off centre (fees usually apply).',
    varies:
      'Treated timber must never go in the green bin. Some councils take short timber offcuts in hard waste collections; in South Australia, councils may accept lengths up to 1.5 metres.',
    dropOff:
      'Council resource recovery centres and building material recyclers take timber, usually for a fee.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/t/timber',
      },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'soil-and-rocks',
    name: 'Soil, rocks and turf',
    bin: 'none',
    aliases: ['soil', 'dirt', 'rocks', 'stones', 'turf', 'potting mix'],
    answer:
      'Soil, rocks, gravel and lawn turf do not go in household bins. Give them away, or take them to a drop-off centre or landscape recycler (fees usually apply).',
    dropOff:
      'Landscape suppliers and construction recyclers often accept clean soil and rocks for reuse. Contaminated soil needs approval from your state’s environment protection authority.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/s/soil',
      },
      {
        name: 'ACT Recyclopaedia: Rocks',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/r/rocks-large-garden-rocks',
      },
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/food',
      },
    ],
  },
  {
    slug: 'garden-hoses',
    name: 'Garden hoses and irrigation pipe',
    bin: 'general',
    aliases: ['hose', 'garden hose', 'hosepipe', 'irrigation pipe', 'poly pipe', 'drip line'],
    answer:
      'Garden hoses and irrigation pipe go in the general waste bin, never the recycling bin. They damage the machines at recycling plants.',
    prepare: ['Cut them into short lengths'],
    dropOff: 'Give away hoses that still work.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/g/garden-hoses,-tools-and-equipment',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'Recycle Right WA: 3-bin FOGO',
        url: 'https://recycleright.wa.gov.au/which-3-bin-fogo/',
      },
    ],
  },
  {
    slug: 'kitty-litter',
    name: 'Kitty litter',
    bin: 'general',
    aliases: ['cat litter', 'kitty litter', 'pet litter', 'cat poo'],
    answer:
      'Used kitty litter goes in the general waste bin, bagged. Do not put it in the recycling bin, even if it is made from paper.',
    prepare: ['Bag it so it does not spill'],
    varies:
      'NSW rules ban any kind of cat litter from the FOGO bin. South Australia allows certified compostable kitty litter in the green bin.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/k/kitty-litter',
      },
      {
        name: 'NSW EPA: FOGO frequently asked questions',
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/FOGO-information-for-households/FOGO-frequently-asked-questions',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'vacuum-dust',
    name: 'Vacuum cleaner dust and lint',
    bin: 'general',
    aliases: ['vacuum dust', 'vacuum bag', 'dryer lint', 'lint', 'dust'],
    answer:
      'Vacuum cleaner dust, vacuum bags and dryer lint go in the general waste bin. They can contain chemicals and microplastics, so they do not go in the FOGO bin.',
    sources: [
      {
        name: 'NSW EPA: What can and can’t go in your FOGO bin',
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/what-can-go-in-your-fogo-bin',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/v/vacuum-cleaner-debrisdust',
      },
    ],
  },
  {
    slug: 'ash',
    name: 'Ash from fireplaces and barbecues',
    bin: 'general',
    aliases: ['ashes', 'fireplace ash', 'wood ash', 'charcoal', 'BBQ ash'],
    answer:
      'Ash goes in the general waste bin, but only once it is completely cold and no longer smouldering.',
    prepare: ['Let it cool completely', 'Bag it'],
    varies:
      'The ACT says not to put ash in a home compost or worm farm, as it harms plants and worms. South Australia says cold charcoal ash can go in a home compost or worm farm.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/a/ash',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'cigarette-butts',
    name: 'Cigarette butts',
    bin: 'general',
    aliases: ['cigarette butt', 'cigarettes', 'cigars', 'smokes', 'durries'],
    answer:
      'Put cigarette butts and cigars in the general waste bin, only once they are fully out and cold. They cannot be recycled or composted.',
    varies: 'Vapes are different: they contain batteries and never go in any household bin.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/cigarette-butts',
      },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
    ],
  },
  // Added 2026-12-13: bathroom, health and dangerous.
  {
    slug: 'toilet-paper-rolls',
    name: 'Toilet paper rolls',
    bin: 'recycling',
    aliases: ['toilet rolls', 'toilet roll tubes', 'cardboard tubes'],
    answer:
      'Empty toilet paper rolls are cardboard, so they go in the recycling bin. You can also put them in a home compost.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/t/toilet-paper-rolls',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'Merri-bek City Council A–Z guide',
        url: 'https://www.merri-bek.vic.gov.au/living-in-merri-bek/waste-and-recycling/recycling-a-to-z-guide/',
      },
    ],
  },
  {
    slug: 'face-masks',
    name: 'Face masks',
    bin: 'general',
    aliases: ['masks', 'surgical masks', 'P2 masks', 'N95 masks', 'disposable masks'],
    answer:
      'Disposable face masks, such as surgical and P2 masks, go in the general waste bin. They are made of mixed materials that recycling plants cannot sort.',
    varies: 'Unused masks can be given to a friend or donated to charity.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/m/masks',
      },
    ],
  },
  {
    slug: 'disposable-gloves',
    name: 'Disposable gloves',
    bin: 'general',
    aliases: ['gloves', 'latex gloves', 'rubber gloves', 'nitrile gloves', 'kitchen gloves'],
    answer:
      'Disposable gloves, such as latex and rubber gloves, go in the general waste bin. Never flush them down the toilet.',
    sources: [
      {
        name: 'Glen Eira City Council A–Z guide',
        url: 'https://www.gleneira.vic.gov.au/services/rubbish-and-recycling/rubbish-or-recyclable-our-a-z-guide/disposable-gloves',
      },
      {
        name: 'Merri-bek City Council A–Z guide',
        url: 'https://www.merri-bek.vic.gov.au/living-in-merri-bek/waste-and-recycling/recycling-a-to-z-guide/',
      },
      {
        name: 'Toowoomba Regional Council: To flush or not to flush',
        url: 'https://www.trc.qld.gov.au/services-and-facilities/waste-water/to-flush-or-not-to-flush/',
      },
    ],
  },
  {
    slug: 'band-aids-and-bandages',
    name: 'Band-aids and bandages',
    bin: 'general',
    aliases: ['band-aids', 'bandaids', 'bandages', 'plasters', 'dressings', 'first aid waste'],
    answer:
      'Used band-aids, bandages and dressings from home first aid go in the general waste bin. Never flush them down the toilet.',
    varies:
      'Needles and other sharps never go loose in a household bin, and medicines go back to a pharmacy.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/clinical-and-medical-waste',
      },
      {
        name: 'City of Cockburn A–Z guide',
        url: 'https://www.cockburn.wa.gov.au/Environment-and-Waste/Rubbish-Waste-and-Recycling/Sorting-and-Reducing-Waste/Waste-Disposal-Guides/Two-Bin-System-A-Z-Guide',
      },
      {
        name: 'Toowoomba Regional Council: To flush or not to flush',
        url: 'https://www.trc.qld.gov.au/services-and-facilities/waste-water/to-flush-or-not-to-flush/',
      },
    ],
  },
  {
    slug: 'razors',
    name: 'Razors and razor blades',
    bin: 'general',
    aliases: ['disposable razors', 'razor blades', 'shavers', 'safety razor blades', 'Gillette'],
    answer:
      'Disposable razors and razor blades go in the general waste bin, not the recycling. They mix metal and plastic and are too small to sort.',
    prepare: ['Cover or enclose sharp edges before you bin them, for example with the blade guard'],
    varies: 'Electric razors and shavers are e-waste, so take them to an e-waste drop-off.',
    dropOff:
      'You can also collect used razors and send them for recycling through TerraCycle’s razor recycling program.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/r/razors',
      },
      {
        name: 'Glen Eira City Council A–Z guide',
        url: 'https://www.gleneira.vic.gov.au/services/rubbish-and-recycling/rubbish-or-recyclable-our-a-z-guide/razor-blades',
      },
    ],
  },
  {
    slug: 'contact-lenses',
    name: 'Contact lenses',
    bin: 'general',
    aliases: [
      'contacts',
      'contact lens packets',
      'contact lens blister packs',
      'daily contacts',
      'contact lens case',
    ],
    answer:
      'Used contact lenses go in the general waste bin, along with their small foil-and-plastic blister packs. The cardboard box goes in the recycling bin.',
    varies: 'Unused contact lenses can be donated to Lions Recycle for Sight.',
    dropOff:
      'Opticycle collects used contact lens cases for recycling at participating optometrists. Check the Opticycle website for a store near you.',
    sources: [
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'Glen Eira City Council A–Z guide',
        url: 'https://www.gleneira.vic.gov.au/services/rubbish-and-recycling/rubbish-or-recyclable-our-a-z-guide/contact-lenses',
      },
      { name: 'Opticycle', url: 'https://www.opticycle.com.au/' },
    ],
  },
  {
    slug: 'condoms',
    name: 'Condoms',
    bin: 'general',
    aliases: ['condom', 'used condoms', 'condom wrappers'],
    answer:
      'Used condoms go in the general waste bin. Never flush them: only pee, poo and toilet paper should go down the toilet.',
    sources: [
      {
        name: 'City of Cockburn A–Z guide',
        url: 'https://www.cockburn.wa.gov.au/Environment-and-Waste/Rubbish-Waste-and-Recycling/Sorting-and-Reducing-Waste/Waste-Disposal-Guides/Two-Bin-System-A-Z-Guide',
      },
      {
        name: 'Gippsland Water: What you can and can’t flush',
        url: 'https://www.gww.com.au/faults-works/helpful-advice/what-you-can-cant-flush',
      },
    ],
  },
  {
    slug: 'nail-polish',
    name: 'Nail polish and remover',
    bin: 'general',
    aliases: ['nail polish', 'nail varnish', 'nail polish remover', 'acetone'],
    answer:
      'Nail polish bottles go in the general waste bin. They are too small to be sorted for recycling. Give unused polish to a friend.',
    varies:
      'Some Victorian councils, such as Glen Eira, ask you to take nail polish and nail polish remover to a free Detox Your Home chemical collection instead of the bin. Detox Your Home accepts nail polish remover.',
    dropOff:
      'In Victoria, Detox Your Home events run by Sustainability Victoria and councils accept household chemicals for free. Book ahead.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/n/nail-polish',
      },
      {
        name: 'Merri-bek City Council A–Z guide',
        url: 'https://www.merri-bek.vic.gov.au/living-in-merri-bek/waste-and-recycling/recycling-a-to-z-guide/',
      },
      {
        name: 'Glen Eira City Council A–Z guide',
        url: 'https://www.gleneira.vic.gov.au/services/rubbish-and-recycling/rubbish-or-recyclable-our-a-z-guide/nail-polish-remover',
      },
      {
        name: 'Mildura Rural City Council: Detox Your Home',
        url: 'https://mildura.vic.gov.au/Services/Waste-Management/Detox-Your-Home',
      },
    ],
  },
  {
    slug: 'thermometers',
    name: 'Thermometers',
    bin: 'none',
    aliases: [
      'mercury thermometer',
      'digital thermometer',
      'glass thermometer',
      'fever thermometer',
    ],
    answer:
      'Mercury-in-glass thermometers never go in any household bin. Mercury is highly toxic and can contaminate groundwater. Digital thermometers have a battery, so they do not go in household bins either.',
    prepare: ['Take the button battery out of a digital thermometer if you can, and tape over it'],
    dropOff:
      'Take mercury thermometers to a household hazardous waste drop-off, such as the ACT’s Mugga Lane and Mitchell resource management centres (up to 10 items) or South Australia’s free hazardous waste depots. Take digital thermometers to an e-waste or hazardous waste drop-off, and loose button batteries to a B-cycle drop-off point.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/t/thermometers-mercury-in-glass',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/e/electrical-items',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/b/batteries-household',
      },
    ],
  },
  {
    slug: 'lighters',
    name: 'Lighters',
    bin: 'general',
    aliases: ['cigarette lighters', 'disposable lighters', 'gas lighter', 'Bic lighter', 'Zippo'],
    answer:
      'Empty lighters go in the general waste bin. This includes disposable gas lighters and refillable fluid lighters.',
    prepare: ['Make sure the lighter is empty before you bin it'],
    sources: [
      {
        name: 'Merri-bek City Council A–Z guide',
        url: 'https://www.merri-bek.vic.gov.au/living-in-merri-bek/waste-and-recycling/recycling-a-to-z-guide/',
      },
      {
        name: 'Redland City Council: Hazardous waste',
        url: 'https://www.redland.qld.gov.au/Waste-and-recycling/Guidance-on-different-types-of-waste/Hazardous-waste',
      },
    ],
  },
  {
    slug: 'fireworks',
    name: 'Fireworks',
    bin: 'none',
    aliases: ['fire crackers', 'firecrackers', 'sparklers', 'Catherine wheels', 'unused fireworks'],
    answer:
      'Unused fireworks never go in any household bin. They can explode and hurt waste workers.',
    dropOff:
      'In the ACT, take them to the ACT Firearms Registry at Mitchell (02 5126 9076). Elsewhere, call your local police station to ask how to dispose of them.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/f/fire-crackers',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'flares',
    name: 'Marine and emergency flares',
    bin: 'none',
    aliases: [
      'marine flares',
      'expired flares',
      'boat flares',
      'distress flares',
      'emergency flares',
    ],
    answer:
      'Flares never go in any household or public bin, and most waste facilities do not accept them. Never set off a flare unless it is a real emergency; in NSW it is an offence.',
    varies:
      'In NSW, expired flares are classed as explosives. In Queensland, Maritime Safety Queensland lists flare drop-off locations.',
    dropOff:
      'In NSW, take them to a free NSW Maritime collection site during one of its collection rounds (the dates are on its page). In the ACT, take them to the ACT Firearms Registry at Mitchell or hold them for a NSW collection. In Victoria and South Australia, call your local police station first.',
    sources: [
      {
        name: 'NSW Government: Disposing of expired marine flares',
        url: 'https://www.nsw.gov.au/driving-boating-and-transport/waterways-safety-and-rules/lifejackets-and-safety-equipment/flare-disposal',
      },
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/f/flares',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'City of Greater Geelong: Safe disposal of hazardous waste',
        url: 'https://www.geelongcity.vic.gov.au/services/rubbish-and-recycling/safe-disposal-hazardous-waste',
      },
      {
        name: 'Redland City Council: Hazardous waste',
        url: 'https://www.redland.qld.gov.au/Waste-and-recycling/Guidance-on-different-types-of-waste/Hazardous-waste',
      },
    ],
  },
  {
    slug: 'ammunition',
    name: 'Ammunition',
    bin: 'none',
    aliases: ['bullets', 'ammo', 'shotgun shells', 'explosives'],
    answer:
      'Ammunition never goes in any household bin, and waste facilities and chemical collections do not accept it. If you are not sure what an item is, do not handle it; report it to the police.',
    dropOff:
      'Take unwanted ammunition to your local police station; call first. In the ACT you can also use the AFP Exhibit Management Centre in Mitchell (02 5126 9074). In Victoria, licensed firearms dealers may also take it.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/e/explosives-and-guns',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'City of Greater Geelong: Safe disposal of hazardous waste',
        url: 'https://www.geelongcity.vic.gov.au/services/rubbish-and-recycling/safe-disposal-hazardous-waste',
      },
    ],
  },
  {
    slug: 'petrol-and-fuel',
    name: 'Petrol and fuel',
    bin: 'none',
    aliases: ['petrol', 'diesel', 'kerosene', 'old fuel', 'lawn mower fuel', 'jerry can'],
    answer:
      'Petrol, diesel, kerosene and other fuels never go in any household bin, down the drain or on the ground. Take them to a free household chemical drop-off.',
    prepare: [
      'Keep fuel in a metal container or an approved jerry can, never an ice-cream tub or other household container',
    ],
    dropOff:
      'NSW: Household Chemical CleanOut events take motor fuels (up to 20 litres). ACT: Mugga Lane and Mitchell resource management centres take up to 5 litres free. Victoria: Detox Your Home events take fuels. SA: the free household hazardous waste depots take petrol and diesel.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/f/fuels',
      },
      {
        name: 'NSW EPA: Household Chemical CleanOut',
        url: 'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/household-recycling-overview/household-chemical-cleanout',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'Mildura Rural City Council: Detox Your Home',
        url: 'https://mildura.vic.gov.au/Services/Waste-Management/Detox-Your-Home',
      },
    ],
  },
  {
    slug: 'antifreeze-and-coolant',
    name: 'Antifreeze and coolant',
    bin: 'none',
    aliases: [
      'antifreeze',
      'anti-freeze',
      'coolant',
      'radiator coolant',
      'engine coolant',
      'brake fluid',
    ],
    answer:
      'Antifreeze, engine coolant and brake fluid are hazardous chemicals. They never go in any household bin. Take them to a free household chemical drop-off.',
    dropOff:
      'ACT: Mugga Lane and Mitchell resource management centres (up to 20 litres). Victoria: Detox Your Home events. SA: the free household hazardous waste depots. Elsewhere, ask your council about its household chemical drop-off.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/chemicals',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'Glen Eira City Council A–Z guide',
        url: 'https://www.gleneira.vic.gov.au/services/rubbish-and-recycling/rubbish-or-recyclable-our-a-z-guide/anti-freeze',
      },
    ],
  },
  // Added 2026-12-13: around the home, bulky and building.
  // Around the home
  {
    slug: 'candles',
    name: 'Candles',
    bin: 'general',
    aliases: ['candle', 'tea lights', 'tealight candles', 'candle wax', 'candle jars'],
    answer:
      'Used candles and tea lights go in the general waste bin. Tea lights are too small to be sorted at recycling plants, so they cannot go in the recycling bin.',
    prepare: [
      'Donate unused candles',
      'Scrape leftover wax out of candle jars so you can reuse them',
    ],
    varies:
      'Glass candle jars cannot go in the recycling bin: they are made from heat-resistant glass, which does not recycle with bottles and jars. Inner West Council in Sydney takes clean jars for reuse.',
    sources: [
      { name: 'Glen Eira City Council A–Z guide', url: `${GE_AZ}/tea-light-candles` },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'Inner West Council: A–Z reuse and recycling',
        url: 'https://innerwest.nsw.gov.au/live/waste-and-recycling/find-out-more/a-z-what-goes-where',
      },
      {
        name: 'Merri-bek City Council: A to Z guide',
        url: 'https://www.merri-bek.vic.gov.au/living-in-merri-bek/waste-and-recycling/recycling-a-to-z-guide/',
      },
    ],
  },
  {
    slug: 'coat-hangers',
    name: 'Coat hangers',
    bin: 'general',
    aliases: ['coat hanger', 'wire hangers', 'plastic hangers', 'clothes hangers'],
    answer:
      'Coat hangers never go in the recycling bin, even metal ones. They tangle in the sorting machines. Reuse or donate them, and put broken ones in the general waste bin.',
    prepare: ['Return wire hangers to your dry cleaner; most take back their own'],
    dropOff:
      'Op shops take hangers in good condition. Metal hangers can go to a scrap metal recycler, and the ACT takes them free at its resource management centres.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/coat-hangers',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      { name: 'Glen Eira City Council A–Z guide', url: `${GE_AZ}/coat-hangers` },
    ],
  },
  {
    slug: 'umbrellas',
    name: 'Umbrellas',
    bin: 'general',
    aliases: ['umbrella', 'broken umbrella', 'brolly'],
    answer:
      'Broken umbrellas go in the general waste bin, not the recycling bin. Give umbrellas that still work to an op shop.',
    varies:
      'Some councils, such as Georges River in Sydney, also take them in a bulky waste collection.',
    sources: [
      {
        name: 'Georges River Council: A–Z recycling guide',
        url: 'https://www.georgesriver.nsw.gov.au/Services/Waste/A-Z-Recycling-Guide',
      },
      {
        name: 'Merri-bek City Council: A to Z guide',
        url: 'https://www.merri-bek.vic.gov.au/living-in-merri-bek/waste-and-recycling/recycling-a-to-z-guide/',
      },
    ],
  },
  {
    slug: 'jewellery',
    name: 'Jewellery',
    bin: 'general',
    aliases: ['jewelry', 'costume jewellery', 'necklaces', 'earrings', 'rings', 'bracelets'],
    answer:
      'Jewellery does not go in the recycling bin. Donate wearable pieces to an op shop, and put broken costume jewellery in the general waste bin.',
    sources: [
      { name: 'Glen Eira City Council A–Z guide', url: `${GE_AZ}/jewellery` },
      { name: 'Glen Eira City Council: Accessories', url: `${GE_AZ}/accessories` },
    ],
  },
  {
    slug: 'watches',
    name: 'Watches',
    bin: 'none',
    aliases: ['watch', 'smart watch', 'smartwatch', 'fitness tracker', 'wristwatch'],
    answer:
      'Watches do not go in any household bin. They have batteries inside that can start fires in garbage trucks. Donate or sell working watches, and take broken ones to an e-waste drop-off.',
    dropOff:
      'Council e-waste drop-offs and resource recovery centres take watches. Smart watches and fitness trackers have built-in batteries, so they always go to e-waste.',
    sources: [
      {
        name: 'Maroondah City Council: Watches',
        url: 'https://www.maroondah.vic.gov.au/Residents-property/Waste-rubbish/A-to-Z-of-waste-disposal-guide/Watches',
      },
      {
        name: 'Brimbank City Council: A to Z waste guide',
        url: 'https://www.brimbank.vic.gov.au/living-here/our-environment/reduce-waste/az-recycling-guide',
      },
      {
        name: 'Northern Beaches Council: A to Z guide',
        url: 'https://www.northernbeaches.nsw.gov.au/services/rubbish-and-recycling/a-to-z-guide-to-recycling-reuse-and-disposal',
      },
    ],
  },
  {
    slug: 'photos',
    name: 'Photos and photo paper',
    bin: 'general',
    aliases: ['photographs', 'old photos', 'photo paper', 'negatives', 'slides'],
    answer:
      'Photos, photo paper and negatives go in the general waste bin. The chemical coatings on them mean they cannot be recycled with paper.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/p/photos-and-negatives',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      { name: 'Glen Eira City Council A–Z guide', url: `${GE_AZ}/photographs` },
    ],
  },
  {
    slug: 'cds-dvds-and-tapes',
    name: 'CDs, DVDs and video tapes',
    bin: 'general',
    aliases: ['CDs', 'DVDs', 'VHS tapes', 'video tapes', 'cassette tapes', 'Blu-ray'],
    answer:
      'CDs, DVDs, video and cassette tapes and their cases never go in the recycling bin. Donate ones that still play. If you cannot find a drop-off, put them in the general waste bin.',
    varies:
      'Some councils collect discs and tapes for recycling at libraries or recycling stations, such as Penrith, Glen Eira and Merri-bek.',
    dropOff:
      'Op shops take discs and tapes that still play. Officeworks takes CDs, DVDs and their cases in its in-store recycling program (conditions apply).',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/cds,-dvds,-records',
      },
      {
        name: 'Planet Ark RecyclingNearYou: Tapes',
        url: 'https://recyclingnearyou.com.au/material/home/tapes',
      },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
      { name: 'Glen Eira City Council A–Z guide', url: `${GE_AZ}/dvds` },
    ],
  },
  {
    slug: 'shoes-and-handbags',
    name: 'Shoes and handbags',
    bin: 'general',
    aliases: ['shoes', 'handbags', 'runners', 'sneakers', 'belts'],
    answer:
      'Shoes and handbags never go in the recycling bin. Donate or sell ones in good condition. Put worn-out ones in the general waste bin.',
    dropOff:
      'Op shops take shoes and bags in good condition. Some shoe shops collect worn-out sports shoes for recycling through the TreadLightly program.',
    sources: [
      { name: 'Glen Eira City Council A–Z guide', url: `${GE_AZ}/shoes` },
      { name: 'Glen Eira City Council: Handbags', url: `${GE_AZ}/handbags` },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
    ],
  },
  {
    slug: 'doonas-pillows-and-blankets',
    name: 'Doonas, pillows and blankets',
    bin: 'general',
    aliases: ['doona', 'quilt', 'duvet', 'pillows', 'blankets', 'cushions'],
    answer:
      'Doonas, pillows and blankets do not go in the recycling bin. Donate clean ones in good condition, and put worn-out ones in the general waste bin.',
    varies:
      'Pillows filled with natural fibres, such as wool, cotton or feathers, can go in a home compost once you remove synthetic covers and tags. Sheridan’s recycling program takes doona covers and pillowcases, but not doonas or pillows with filling.',
    dropOff:
      'Animal shelters and vets often take old blankets and towels. Some councils take bedding in a bulky waste collection.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/p/pillows',
      },
      { name: 'Glen Eira City Council A–Z guide', url: `${GE_AZ}/doonas` },
      { name: 'Glen Eira City Council: Blankets', url: `${GE_AZ}/blankets` },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
    ],
  },
  {
    slug: 'balloons',
    name: 'Balloons',
    bin: 'general',
    aliases: ['balloon', 'foil balloons', 'helium balloons', 'latex balloons', 'helium tank'],
    answer:
      'Balloons, including foil ones, go in the general waste bin. Never let them go outdoors: they harm wildlife.',
    varies:
      'Helium tanks for party balloons never go in any household bin, even if they show a recycling symbol. They are a safety risk at waste facilities, so take them to a council drop-off.',
    sources: [
      {
        name: 'Brimbank City Council: A to Z waste guide',
        url: 'https://www.brimbank.vic.gov.au/living-here/our-environment/reduce-waste/az-recycling-guide',
      },
      {
        name: 'City of Whittlesea: Balloons',
        url: 'https://www.whittlesea.vic.gov.au/Environment/Recycling/A-Z-guide-to-waste-and-recycling/Balloons',
      },
      {
        name: 'ACT Recyclopaedia: Helium gas bottles',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/h/helium-balloon-gas-bottles',
      },
    ],
  },
  {
    slug: 'chopsticks-and-bamboo',
    name: 'Chopsticks and bamboo items',
    bin: 'general',
    aliases: [
      'chopsticks',
      'bamboo cutlery',
      'wooden cutlery',
      'skewers',
      'toothpicks',
      'bamboo plates',
    ],
    answer:
      'Wooden and bamboo chopsticks, cutlery and plates go in the general waste bin in most areas. They cannot go in the recycling bin.',
    varies:
      'Rules for green bins differ. South Australia accepts wooden and bamboo cutlery in the green organics bin. The ACT does not accept them in its green or FOGO bins. Uncoated wooden items can go in a home compost.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/b/bamboo',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      {
        name: 'Brimbank City Council: A to Z waste guide',
        url: 'https://www.brimbank.vic.gov.au/living-here/our-environment/reduce-waste/az-recycling-guide',
      },
    ],
  },
  {
    slug: 'sticky-notes',
    name: 'Sticky notes',
    bin: 'general',
    aliases: ['Post-it notes', 'post-its', 'sticky labels'],
    answer:
      'Sticky notes are too small and sticky to be recycled with paper in most areas. Put them in the general waste bin.',
    varies:
      'In South Australia, sticky notes and other small pieces of paper go in the green organics bin. Other councils, such as Kingston in Melbourne, ask for them in the general waste bin. Check your council’s rule.',
    sources: [
      {
        name: 'Green Industries SA: Shredded paper and sticky notes',
        url: 'https://www.whichbin.sa.gov.au/tips/green-bin-shredded-paper-sticky-notes',
      },
      {
        name: 'City of Kingston: Paper',
        url: 'https://www.kingston.vic.gov.au/services/rubbish-and-recycling/a-to-z-of-waste-disposal/paper',
      },
    ],
  },
  {
    slug: 'glue',
    name: 'Glue',
    bin: 'general',
    aliases: ['glue tubes', 'glue sticks', 'PVA glue', 'superglue', 'craft glue'],
    answer:
      'Dry glue and empty glue tubes go in the general waste bin. Let leftover liquid glue harden before you throw it out.',
    prepare: [
      'Take the lid off and leave the glue somewhere dry until it hardens',
      'Spread small amounts on other rubbish so it dries faster',
    ],
    varies:
      'In Victoria, Brimbank sends liquid glues to the Detox Your Home chemical drop-off. Some Officeworks stores take used glue sticks in their school stationery recycling.',
    sources: [
      { name: 'Glen Eira City Council A–Z guide', url: `${GE_AZ}/glue` },
      {
        name: 'Brimbank City Council: A to Z waste guide',
        url: 'https://www.brimbank.vic.gov.au/living-here/our-environment/reduce-waste/az-recycling-guide',
      },
      {
        name: 'Northern Beaches Council: A to Z guide',
        url: 'https://www.northernbeaches.nsw.gov.au/services/rubbish-and-recycling/a-to-z-guide-to-recycling-reuse-and-disposal',
      },
    ],
  },
  {
    slug: 'sandpaper',
    name: 'Sandpaper',
    bin: 'general',
    aliases: ['sand paper', 'glasspaper', 'sanding discs', 'emery paper'],
    answer: 'Used sandpaper goes in the general waste bin. It cannot go in the paper recycling.',
    sources: [
      {
        name: 'Merri-bek City Council: A to Z guide',
        url: 'https://www.merri-bek.vic.gov.au/living-in-merri-bek/waste-and-recycling/recycling-a-to-z-guide/',
      },
    ],
  },

  // Bulky and building
  {
    slug: 'bricks-and-concrete',
    name: 'Bricks and concrete',
    bin: 'none',
    aliases: ['bricks', 'concrete', 'pavers', 'rubble', 'cement'],
    answer:
      'Bricks, pavers and concrete do not go in any household bin or bulky waste collection. Reuse or sell good bricks, and take the rest to a building materials recycler or drop-off centre (fees usually apply).',
    dropOff:
      'Construction recyclers crush bricks and concrete for road base and new building products, and many offer skip bins. Some council transfer stations take them for a fee.',
    sources: [
      {
        name: 'ACT Recyclopaedia: Bricks and pavers',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/b/bricks-and-pavers',
      },
      {
        name: 'ACT Recyclopaedia: Concrete',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/concrete',
      },
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/demolition',
      },
      { name: 'Glen Eira City Council A–Z guide', url: `${GE_AZ}/concrete` },
    ],
  },
  {
    slug: 'tiles',
    name: 'Tiles',
    bin: 'none',
    aliases: ['tile', 'floor tiles', 'bathroom tiles', 'broken tiles', 'ceramic tiles'],
    answer:
      'Tiles do not go in the recycling bin, and most councils do not allow them in any household bin. Give away spare tiles, and take the rest to a building materials recycler.',
    varies:
      'Some councils, such as Merri-bek in Melbourne, allow a few broken tiles in the general waste bin. Penrith and Inner West councils in Sydney do not.',
    dropOff:
      'Building materials recyclers and some landfill sites and transfer stations take tiles, usually for a fee.',
    sources: [
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
      {
        name: 'Inner West Council: A–Z reuse and recycling',
        url: 'https://innerwest.nsw.gov.au/live/waste-and-recycling/find-out-more/a-z-what-goes-where',
      },
      {
        name: 'Merri-bek City Council: Building waste',
        url: 'https://www.merri-bek.vic.gov.au/living-in-merri-bek/waste-and-recycling/recycling-a-to-z-guide/building-waste/',
      },
    ],
  },
  {
    slug: 'plasterboard',
    name: 'Plasterboard',
    bin: 'none',
    aliases: ['Gyprock', 'drywall', 'gyprock offcuts', 'plaster sheets'],
    answer:
      'Plasterboard does not go in any household bin. Clean offcuts can be recycled into new plasterboard, so take it to a building materials recycler or waste facility.',
    prepare: [
      'Keep it clean and dry, and separate from other rubbish',
      'If you are not sure whether there is asbestos, have a licensed professional check before you start',
    ],
    dropOff:
      'Gyprock’s recycling service takes new, clean Gyprock plasterboard, and other recyclers collect clean plasterboard. Fees usually apply.',
    sources: [
      {
        name: 'Planet Ark RecyclingNearYou',
        url: 'https://recyclingnearyou.com.au/material/home/demolition',
      },
      {
        name: 'Merri-bek City Council: Building waste',
        url: 'https://www.merri-bek.vic.gov.au/living-in-merri-bek/waste-and-recycling/recycling-a-to-z-guide/building-waste/',
      },
      {
        name: 'Inner West Council: A–Z reuse and recycling',
        url: 'https://innerwest.nsw.gov.au/live/waste-and-recycling/find-out-more/a-z-what-goes-where',
      },
    ],
  },
  {
    slug: 'carpet-and-rugs',
    name: 'Carpet and rugs',
    bin: 'none',
    aliases: ['carpet', 'rugs', 'underlay', 'carpet offcuts', 'mats'],
    answer:
      'Carpet and rugs do not go in the recycling bin. Small pieces can go in the general waste bin if the lid still closes. Book a bulky waste collection for larger pieces.',
    prepare: ['Roll carpet and tie it in bundles for collection'],
    varies:
      'Size limits differ by council. The ACT takes pieces up to 2 metres long in bulky waste collections; Glen Eira takes pieces up to 1 metre by 1 metre in hard rubbish.',
    dropOff:
      'Ask your carpet installer to take the old carpet. Clean rugs and carpet in good condition can be donated, and council drop-off centres take the rest (fees usually apply).',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/carpet-and-underlay',
      },
      { name: 'Green Industries SA Which Bin', url: 'https://www.whichbin.sa.gov.au/a-z-items' },
      { name: 'Glen Eira City Council A–Z guide', url: `${GE_AZ}/carpet` },
    ],
  },
  {
    slug: 'bikes',
    name: 'Bikes',
    bin: 'none',
    aliases: ['bike', 'bicycle', 'bicycles', 'bike parts'],
    answer:
      'Bikes do not go in any household bin. Fix, sell or donate bikes that can still be ridden, and recycle the rest as scrap metal.',
    prepare: [
      'Take the battery out of e-bikes and e-scooters and drop it at a battery or hazardous waste drop-off',
    ],
    dropOff:
      'Bike charities and recyclers take old bikes. Councils take them at drop-off centres as scrap metal, and many collect them in bulky waste collections.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/b/bicycles',
      },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
      { name: 'Glen Eira City Council A–Z guide', url: `${GE_AZ}/bicycles` },
    ],
  },
  {
    slug: 'prams-and-car-seats',
    name: 'Prams and car seats',
    bin: 'none',
    aliases: ['pram', 'stroller', 'car seat', 'baby capsule', 'booster seat', 'baby gear'],
    answer:
      'Prams and child car seats do not go in household bins. Donate or sell ones that are safe to use. Book a bulky waste collection or take them to a drop-off for the rest.',
    prepare: ['Make unsafe car seats unusable before you throw them out, so no one else uses them'],
    varies:
      'Do not reuse a car seat that is more than 10 years old, has been in a serious crash, or has cracks or frayed straps. In Victoria, Baby Bunting is trialling car seat recycling at 11 stores until April 2027: it is free when you buy a new seat, or $15 a seat otherwise.',
    dropOff:
      'Baby charities take prams and car seats in good condition. Many councils collect them in bulky waste collections.',
    sources: [
      {
        name: 'ACT Recyclopaedia',
        url: 'https://www.cityservices.act.gov.au/recyclopaedia/items/c/childrens-car-seats',
      },
      {
        name: 'Penrith City Council: A–Z of waste and recycling',
        url: 'https://penrithcity.nsw.gov.au/waste-environment/waste/a-z-of-waste-recycling',
      },
      {
        name: 'Georges River Council: A–Z recycling guide',
        url: 'https://www.georgesriver.nsw.gov.au/Services/Waste/A-Z-Recycling-Guide',
      },
      {
        name: 'Baby Bunting: Car seat recycling',
        url: 'https://www.babybunting.com.au/services/car-seat-recycling',
      },
    ],
  },
] as const;
