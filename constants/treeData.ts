export interface TreeItem {
  id: string;
  name: string;
  children?: TreeItem[];
}

export const REFERENCE_DATA: TreeItem[] = [
  {
    id: "root",
    name: "RPG Reference Database",
    children: [
      {
        id: "dnd5e",
        name: "Dungeons & Dragons 5e",
        children: [
          {
            id: "classes",
            name: "Classes",
            children: [
              { 
                id: "c_fighter", name: "Fighter", 
                children: [
                    {id: "f_champ", name: "Champion", children: [{id: "f_c_imp", name: "Improved Critical"}, {id: "f_c_sur", name: "Survivor"}, {id: "f_c_ath", name: "Remarkable Athlete"}]}, 
                    {id: "f_bm", name: "Battle Master", children: [{id: "f_bm_man", name: "Maneuvers"}, {id: "f_bm_sup", name: "Superiority Dice"}, {id: "f_bm_std", name: "Student of War"}]},
                    {id: "f_ek", name: "Eldritch Knight", children: [{id: "f_ek_spell", name: "Spellcasting"}, {id: "f_ek_bond", name: "Weapon Bond"}, {id: "f_ek_war", name: "War Magic"}]}
                ] 
              },
              { 
                id: "c_wizard", name: "Wizard", 
                children: [
                    {id: "w_evo", name: "Evocation", children: [{id: "w_ev_sculpt", name: "Sculpt Spells"}, {id: "w_ev_potent", name: "Potent Cantrip"}, {id: "w_ev_emp", name: "Empowered Evocation"}]}, 
                    {id: "w_nec", name: "Necromancy", children: [{id: "w_ne_grim", name: "Grim Harvest"}, {id: "w_ne_thralls", name: "Undead Thralls"}, {id: "w_ne_soul", name: "Inured to Undeath"}]},
                    {id: "w_abj", name: "Abjuration", children: [{id: "w_ab_ward", name: "Arcane Ward"}, {id: "w_ab_proj", name: "Projected Ward"}, {id: "w_ab_res", name: "Spell Resistance"}]}
                ] 
              },
              { id: "c_rogue", name: "Rogue", children: [{id: "r_thief", name: "Thief"}, {id: "r_asn", name: "Assassin"}, {id: "r_at", name: "Arcane Trickster"}, {id: "r_scout", name: "Scout"}, {id: "r_swash", name: "Swashbuckler"}] },
              { id: "c_cleric", name: "Cleric", children: [{id: "cl_life", name: "Life Domain"}, {id: "cl_war", name: "War Domain"}, {id: "cl_light", name: "Light Domain"}, {id: "cl_temp", name: "Tempest Domain"}, {id: "cl_trick", name: "Trickery Domain"}] },
              { id: "c_paladin", name: "Paladin", children: [{id: "p_dev", name: "Oath of Devotion"}, {id: "p_veng", name: "Oath of Vengeance"}, {id: "p_anc", name: "Oath of Ancients"}, {id: "p_conq", name: "Oath of Conquest"}] },
              { id: "c_bard", name: "Bard", children: [{id: "b_lore", name: "College of Lore"}, {id: "b_val", name: "College of Valor"}, {id: "b_glam", name: "College of Glamour"}, {id: "b_swords", name: "College of Swords"}] },
              { id: "c_monk", name: "Monk", children: [{id: "m_open", name: "Way of Open Hand"}, {id: "m_shad", name: "Way of Shadow"}, {id: "m_ele", name: "Way of Four Elements"}, {id: "m_kensei", name: "Way of the Kensei"}] },
              { id: "c_druid", name: "Druid", children: [{id: "d_land", name: "Circle of the Land"}, {id: "d_moon", name: "Circle of the Moon"}, {id: "d_shep", name: "Circle of the Shepherd"}] }
            ]
          },
          {
            id: "races",
            name: "Races",
            children: [
              { id: "r_human", name: "Human", children: [{id: "rh_std", name: "Standard"}, {id: "rh_var", name: "Variant"}, {id: "rh_mark", name: "Mark of Making"}] },
              { id: "r_elf", name: "Elf", children: [{id: "re_high", name: "High Elf"}, {id: "re_wood", name: "Wood Elf"}, {id: "re_drow", name: "Drow"}, {id: "re_elad", name: "Eladrin"}, {id: "re_shadar", name: "Shadar-Kai"}] },
              { id: "r_dwarf", name: "Dwarf", children: [{id: "rd_hill", name: "Hill Dwarf"}, {id: "rd_mtn", name: "Mountain Dwarf"}, {id: "rd_due", name: "Duergar"}] },
              { id: "r_half", name: "Halfling", children: [{id: "rh_light", name: "Lightfoot"}, {id: "rh_stout", name: "Stout"}, {id: "rh_ghost", name: "Ghostwise"}] },
              { id: "r_gnome", name: "Gnome", children: [{id: "rg_forest", name: "Forest Gnome"}, {id: "rg_rock", name: "Rock Gnome"}, {id: "rg_deep", name: "Deep Gnome"}] },
              { id: "r_tiefling", name: "Tiefling", children: [{id: "rt_as", name: "Asmodeus"}, {id: "rt_me", name: "Mephistopheles"}, {id: "rt_za", name: "Zariel"}, {id: "rt_mam", name: "Mammon"}] },
              { id: "r_dragon", name: "Dragonborn", children: [{id: "rdb_red", name: "Red (Fire)"}, {id: "rdb_blue", name: "Blue (Lightning)"}, {id: "rdb_grn", name: "Green (Poison)"}, {id: "rdb_blk", name: "Black (Acid)"}, {id: "rdb_wht", name: "White (Cold)"}] }
            ]
          },
          {
            id: "equipment",
            name: "Equipment",
            children: [
               { id: "eq_wep", name: "Weapons", children: [
                   {id: "eq_simp", name: "Simple Melee", children: [{id: "w_club", name: "Club"}, {id: "w_dag", name: "Dagger"}, {id: "w_spear", name: "Spear"}, {id: "w_mace", name: "Mace"}]}, 
                   {id: "eq_mart", name: "Martial Melee", children: [{id: "w_swd", name: "Longsword"}, {id: "w_axe", name: "Greataxe"}, {id: "w_maul", name: "Maul"}, {id: "w_rap", name: "Rapier"}]},
                   {id: "eq_range", name: "Ranged", children: [{id: "w_sb", name: "Shortbow"}, {id: "w_lb", name: "Longbow"}, {id: "w_xbow", name: "Crossbow"}, {id: "w_blow", name: "Blowgun"}]}
                ]},
               { id: "eq_arm", name: "Armor", children: [
                   {id: "eq_light", name: "Light", children: [{id: "a_pad", name: "Padded"}, {id: "a_lea", name: "Leather"}, {id: "a_stud", name: "Studded Leather"}]}, 
                   {id: "eq_med", name: "Medium", children: [{id: "a_hide", name: "Hide"}, {id: "a_chain", name: "Chain Shirt"}, {id: "a_scale", name: "Scale Mail"}, {id: "a_breast", name: "Breastplate"}]}, 
                   {id: "eq_heavy", name: "Heavy", children: [{id: "a_ring", name: "Ring Mail"}, {id: "a_chainm", name: "Chain Mail"}, {id: "a_splint", name: "Splint"}, {id: "a_plate", name: "Plate"}]}
                ]},
               { id: "eq_gear", name: "Adventuring Gear", children: [
                   {id: "g_packs", name: "Packs", children: [{id: "p_burg", name: "Burglar's Pack"}, {id: "p_dip", name: "Diplomat's Pack"}, {id: "p_dun", name: "Dungeoneer's Pack"}]},
                   {id: "g_tools", name: "Tools", children: [{id: "t_thief", name: "Thieves' Tools"}, {id: "t_herb", name: "Herbalism Kit"}, {id: "t_nav", name: "Navigator's Tools"}]}
               ]}
            ]
          }
        ]
      },
      {
        id: "gurps",
        name: "GURPS 4e",
        children: [
          {
            id: "attributes",
            name: "Primary Attributes",
            children: [
              { id: "st", name: "Strength (ST)", children: [{id: "st_lift", name: "Lifting ST"}, {id: "st_strike", name: "Striking ST"}] },
              { id: "dx", name: "Dexterity (DX)", children: [{id: "dx_fine", name: "High Manual Dexterity"}] },
              { id: "iq", name: "Intelligence (IQ)", children: [{id: "iq_will", name: "Will"}, {id: "iq_per", name: "Perception"}] },
              { id: "ht", name: "Health (HT)", children: [{id: "ht_fp", name: "Fatigue Points"}, {id: "ht_speed", name: "Basic Speed"}] }
            ]
          },
          {
            id: "ads",
            name: "Advantages",
            children: [
              { id: "ad_phys", name: "Physical", children: [{id: "ad_amb", name: "Ambidexterity"}, {id: "ad_fit", name: "Fit"}, {id: "ad_tough", name: "High Pain Threshold"}, {id: "ad_reg", name: "Regeneration"}, {id: "ad_flight", name: "Flight"}] },
              { id: "ad_ment", name: "Mental", children: [{id: "ad_eid", name: "Eidetic Memory"}, {id: "ad_fear", name: "Fearlessness"}, {id: "ad_int", name: "Intuition"}, {id: "ad_emp", name: "Empathy"}] },
              { id: "ad_soc", name: "Social", children: [{id: "ad_rank", name: "Rank"}, {id: "ad_stat", name: "Status"}, {id: "ad_wlth", name: "Wealth"}, {id: "ad_rep", name: "Reputation"}, {id: "ad_allies", name: "Allies"}] },
              { id: "ad_sup", name: "Supernatural", children: [{id: "ad_luck", name: "Luck"}, {id: "ad_mag", name: "Magery"}, {id: "ad_pow", name: "Power Investiture"}] }
            ]
          },
          {
             id: "disads",
             name: "Disadvantages",
             children: [
                { id: "da_phys", name: "Physical", children: [{id: "da_bad", name: "Bad Back"}, {id: "da_blind", name: "Blindness"}, {id: "da_one", name: "One Hand"}, {id: "da_mute", name: "Mute"}, {id: "da_hem", name: "Hemophilia"}] },
                { id: "da_ment", name: "Mental", children: [{id: "da_hon", name: "Honesty"}, {id: "da_bloods", name: "Bloodlust"}, {id: "da_para", name: "Paranoia"}, {id: "da_cow", name: "Cowardice"}, {id: "da_gluttony", name: "Gluttony"}] }
             ]
          },
          {
             id: "skills",
             name: "Skills",
             children: [
                 { id: "sk_com", name: "Combat", children: [{id: "sk_brawl", name: "Brawling"}, {id: "sk_broad", name: "Broadsword"}, {id: "sk_guns", name: "Guns"}] },
                 { id: "sk_soc", name: "Social", children: [{id: "sk_dip", name: "Diplomacy"}, {id: "sk_fast", name: "Fast-Talk"}, {id: "sk_int", name: "Intimidation"}] },
                 { id: "sk_mag", name: "Magical", children: [{id: "sk_thaum", name: "Thaumatology"}, {id: "sk_alch", name: "Alchemy"}] }
             ]
          }
        ]
      },
      {
        id: "settings",
        name: "World Settings",
        children: [
          {
            id: "fantasy",
            name: "High Fantasy",
            children: [
              { id: "s_fr", name: "Forgotten Realms", children: [{id: "fr_wd", name: "Waterdeep"}, {id: "fr_bg", name: "Baldur's Gate"}, {id: "fr_ic", name: "Icewind Dale"}, {id: "fr_cal", name: "Calimshan"}] },
              { id: "s_dl", name: "Dragonlance", children: [{id: "dl_kryn", name: "Krynn"}, {id: "dl_takh", name: "Takhisis"}, {id: "dl_sol", name: "Solamnia"}, {id: "dl_ner", name: "Neraka"}] },
              { id: "s_eb", name: "Eberron", children: [{id: "eb_sharn", name: "Sharn"}, {id: "eb_mourn", name: "Mournland"}, {id: "eb_xend", name: "Xen'drik"}] }
            ]
          },
          {
            id: "scifi",
            name: "Sci-Fi",
            children: [
              { id: "sf_trav", name: "Traveller", children: [{id: "tr_imp", name: "Third Imperium"}, {id: "tr_zho", name: "Zhodani Consulate"}, {id: "tr_var", name: "Vargr Extents"}] },
              { id: "sf_cyb", name: "Cyberpunk", children: [{id: "cp_nc", name: "Night City"}, {id: "cp_net", name: "The Net"}, {id: "cp_corp", name: "Corporate Zones"}, {id: "cp_nom", name: "Nomad Badlands"}] },
              { id: "sf_sw", name: "Space Opera", children: [{id: "sw_emp", name: "Empire"}, {id: "sw_reb", name: "Rebellion"}, {id: "sw_jedi", name: "Jedi Order"}] }
            ]
          },
          {
             id: "modern",
             name: "Modern/Horror",
             children: [
                { id: "md_cth", name: "Call of Cthulhu", children: [{id: "cc_ark", name: "Arkham"}, {id: "cc_ins", name: "Innsmouth"}, {id: "cc_dun", name: "Dunwich"}] },
                { id: "md_wod", name: "World of Darkness", children: [{id: "wd_vtm", name: "Vampire"}, {id: "wd_wta", name: "Werewolf"}, {id: "wd_mta", name: "Mage"}] },
                { id: "md_delt", name: "Delta Green", children: [{id: "dg_prog", name: "The Program"}, {id: "dg_out", name: "Outlaws"}] }
             ]
          }
        ]
      }
    ]
  }
];