import org.jahia.bin.errors.ErrorFileDumper
import org.jahia.tools.jvm.ThreadMonitor

boolean active = Boolean.parseBoolean("MONITOR_ACTIVE")
switch ("MONITOR_NAME") {
    case "errorFileDumper":
        ErrorFileDumper.setFileDumpActivated(active)
        break
    case "threadDumpMonitor":
        ThreadMonitor.getInstance().setActivated(active)
        break
    default:
        throw new IllegalArgumentException("Unknown monitor: MONITOR_NAME")
}
