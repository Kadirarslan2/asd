package org.bukkit.plugin.java;
public abstract class JavaPlugin implements org.bukkit.plugin.Plugin {
    public void onEnable() {}
    public void onDisable() {}
    public org.bukkit.configuration.file.FileConfiguration getConfig() { throw new UnsupportedOperationException(); }
    public void saveDefaultConfig() {}
    public void saveConfig() {}
    public java.util.logging.Logger getLogger() { throw new UnsupportedOperationException(); }
    public org.bukkit.command.PluginCommand getCommand(String name) { throw new UnsupportedOperationException(); }
    public boolean onCommand(org.bukkit.command.CommandSender s, org.bukkit.command.Command c, String l, String[] a) { return false; }
}
