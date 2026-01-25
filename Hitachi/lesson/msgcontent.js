//*****************************************************************************
// Copyright 2004 Hitachi Data Systems                                        *
// Developed by Clifford Hopwood, Hitachi Data Systems                        *
//*****************************************************************************
// last revision 2005.05.31
//*****************************************************************************
// Controls:                                                                  *
//  -  content of text (change for languages)                                 *
//*****************************************************************************

function say(txtmsg) {
  switch (txtmsg) {
	case "openStageFrameError": return "A problem with the frames was encountered.";
	case "bookmarkFound": return "A previous session of this course has been detected. Would you like to continue or start at the beginning?";
	case "bookmarkYes": return "Continue from previous session";
	case "bookmarkNo": return "Start at beginning of course";
	case "recoverDataFound": return "Recovery data has been detected.<br>If your last session was terminated without saving data, it may be possible to recover the session.<br>If you would like to attempt to recover this data click Recover, otherwise click Skip.";
	case "recoverYes": return "Recover";
	case "recoverNo": return "Skip";
	case "errorSaving": return "Error saving data";
	case "errorClosing": return "Error closing session";
	case "noInitialize": return "Unable to initialize";
	case "noAPI": return "Unable to find an API adapter";
	case "noLocation": return "Unable to retrieve last location. Opening course from start.";
	case "noPlayer": return "Unable to build player";
	case "noNavigation": return "Unable to load navigation";
	case "txtmsg160": return "\nYour submission is about to be sent.\n\nClick OK to submit.\n\nClick CANCEL to cancel.";
	case "previousScore": return "Your previous attempt was scored at";
	case "previouslyCompleted": return "You have already completed this course.";
	case "coreEntryError": return "An error has been encountered while attempting to retrieve the entry type.";
	default : return "message not found";
  }

}
