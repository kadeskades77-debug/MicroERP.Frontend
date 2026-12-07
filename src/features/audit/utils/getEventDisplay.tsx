import Add from "@mui/icons-material/Add";
import Cancel from "@mui/icons-material/Cancel";
import CheckCircle from "@mui/icons-material/CheckCircle";
import Close from "@mui/icons-material/Close";
import Delete from "@mui/icons-material/Delete";
import Description from "@mui/icons-material/Description";
import Edit from "@mui/icons-material/Edit";
import EventAvailable from "@mui/icons-material/EventAvailable";
import Lock from "@mui/icons-material/Lock";
import Payments from "@mui/icons-material/Payments";
import Person from "@mui/icons-material/Person";
import Undo from "@mui/icons-material/Undo";

type Translate = (key: string) => string;

export interface ActivityEventDisplay {
  icon: React.ReactNode;
  color: string;
  title: string;
}

function translateTitle(
  t: Translate,
  key: string,
  fallback: string,
): string {
  const translated = t(key);
  return translated && translated !== key ? translated : fallback;
}

export function getEventDisplay(
  action: string,
  entityName: string,
  t: Translate,
): ActivityEventDisplay {
  const rawAction = action ?? "";
  const rawEntity = entityName ?? "";
  const fallback = `${rawAction} ${rawEntity}`.trim() || "—";
  const a = rawAction.toLowerCase();
  const e = rawEntity.toLowerCase();
  const title = (key: string) => translateTitle(t, key, fallback);

  if (a === "create" && e === "employee") {
    return { icon: <Person fontSize="small" />, color: "primary.main", title: title("activity.event.employeeCreated") };
  }
  if (a === "update" && e === "employee") {
    return { icon: <Edit fontSize="small" />, color: "primary.main", title: title("activity.event.employeeUpdated") };
  }
  if (a === "delete" && e === "employee") {
    return { icon: <Delete fontSize="small" />, color: "error.main", title: title("activity.event.employeeDeleted") };
  }
  if (a === "restore" && e === "employee") {
    return { icon: <Undo fontSize="small" />, color: "success.main", title: title("activity.event.employeeRestored") };
  }
  if (a === "create" && e === "employeesalarycomponent") {
    return { icon: <Payments fontSize="small" />, color: "success.main", title: title("activity.event.salaryCreated") };
  }
  if (a === "update" && e === "employeesalarycomponent") {
    return { icon: <Payments fontSize="small" />, color: "primary.main", title: title("activity.event.salaryUpdated") };
  }
  if (a === "create" && e === "employeeleave") {
    return { icon: <EventAvailable fontSize="small" />, color: "info.main", title: title("activity.event.leaveRequested") };
  }
  if (a === "approve" && e === "employeeleave") {
    return { icon: <CheckCircle fontSize="small" />, color: "success.main", title: title("activity.event.leaveApproved") };
  }
  if (a === "reject" && e === "employeeleave") {
    return { icon: <Close fontSize="small" />, color: "error.main", title: title("activity.event.leaveRejected") };
  }
  if (a === "cancel" && e === "employeeleave") {
    return { icon: <Cancel fontSize="small" />, color: "warning.main", title: title("activity.event.leaveCancelled") };
  }
  if (a === "create" && e === "employeedocument") {
    return { icon: <Description fontSize="small" />, color: "success.main", title: title("activity.event.documentAdded") };
  }
  if (a === "delete" && e === "employeedocument") {
    return { icon: <Delete fontSize="small" />, color: "error.main", title: title("activity.event.documentRemoved") };
  }
  if (a === "update" && e === "employeeevaluation") {
    return { icon: <Edit fontSize="small" />, color: "primary.main", title: title("activity.event.evaluationUpdated") };
  }
  if (a === "create" && e === "employeeloan") {
    return { icon: <Payments fontSize="small" />, color: "info.main", title: title("activity.event.loanCreated") };
  }
  if (a === "update" && e === "employeeloan") {
    return { icon: <Payments fontSize="small" />, color: "primary.main", title: title("activity.event.loanUpdated") };
  }
  if (a === "delete" && e === "employeeloan") {
    return { icon: <Delete fontSize="small" />, color: "error.main", title: title("activity.event.loanDeleted") };
  }
  if (a === "resetpassword" && e === "applicationuser") {
    return { icon: <Lock fontSize="small" />, color: "warning.main", title: title("activity.event.passwordReset") };
  }
  if (a === "update" && e === "employeeovertime") {
    return { icon: <Edit fontSize="small" />, color: "primary.main", title: title("activity.event.overtimeUpdated") };
  }
  if (a === "update" && e === "leaveattachment") {
    return { icon: <Description fontSize="small" />, color: "primary.main", title: title("activity.event.attachmentUpdated") };
  }

  if (a === "create") {
    return { icon: <Add fontSize="small" />, color: "success.main", title: title("activity.event.created") };
  }
  if (a === "update") {
    return { icon: <Edit fontSize="small" />, color: "primary.main", title: title("activity.event.updated") };
  }
  if (a === "delete") {
    return { icon: <Delete fontSize="small" />, color: "error.main", title: title("activity.event.deleted") };
  }
  if (a === "approve") {
    return { icon: <CheckCircle fontSize="small" />, color: "success.main", title: title("activity.event.approved") };
  }
  if (a === "reject") {
    return { icon: <Close fontSize="small" />, color: "error.main", title: title("activity.event.rejected") };
  }
  if (a === "cancel") {
    return { icon: <Cancel fontSize="small" />, color: "warning.main", title: title("activity.event.cancelled") };
  }

  return { icon: <Edit fontSize="small" />, color: "text.secondary", title: fallback };
}
