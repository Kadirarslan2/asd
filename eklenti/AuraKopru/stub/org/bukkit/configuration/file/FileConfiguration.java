package org.bukkit.configuration.file;
public abstract class FileConfiguration {
    public String getString(String path, String def) { throw new UnsupportedOperationException(); }
    public int getInt(String path, int def) { throw new UnsupportedOperationException(); }
    public boolean getBoolean(String path, boolean def) { throw new UnsupportedOperationException(); }
    public java.util.List<String> getStringList(String path) { throw new UnsupportedOperationException(); }
    public void set(String path, Object value) { throw new UnsupportedOperationException(); }
}
