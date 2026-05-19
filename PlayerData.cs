using System;
using System.Collections.Generic;
using System.Text.Json;

namespace PetSimulatorBackend
{
    // Czysty i elegancki model DTO dla ewentualnego zapisu bazy danych.
    public class PlayerData
    {
        public string PlayerId { get; set; } = Guid.NewGuid().ToString();
        public string Username { get; set; } = "Player_1";
        
        // Ekonomia zbalansowana pod late-game
        public long Coins { get; set; } = 0;
        public long Gems { get; set; } = 0;
        
        // System RPG
        public int Level { get; set; } = 1;
        public float Xp { get; set; } = 0f;
        public float BaseDamage { get; set; } = 1.0f;
        
        // Kolekcje
        public List<PetData> EquippedPets { get; set; } = new List<PetData>();
        public List<string> UnlockedWorlds { get; set; } = new List<string> { "Spawn Hub" };

        public string Serialize()
        {
            var options = new JsonSerializerOptions { WriteIndented = true };
            return JsonSerializer.Serialize(this, options);
        }
    }

    public class PetData
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string Name { get; set; }
        public string Rarity { get; set; } // "Common", "Rare", "Epic", "Legendary", "Mythical"
        public float Multiplier { get; set; }
    }
}