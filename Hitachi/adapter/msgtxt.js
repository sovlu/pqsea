//*****************************************************************************
// Copyright 2004 Hitachi Data Systems                                        *
// Developed by Clifford Hopwood, Hitachi Data Systems                        *
//*****************************************************************************
// last revision 2005.12.01
//*****************************************************************************
// Controls:                                                                  *
//  -  content of text (change for languages)                                 *
//*****************************************************************************

function say(txtmsg) {
  switch (txtmsg) {
	case "keepOpen": return "Do not close this window until instructed to do so.";
	case "connect": return "Connecting";
	case "init": return "Initializing...";
	case "getData": return "Retrieving Data...";
	case "checkPopup": return "Please ensure your browser does not not have pop-up blocking enabled and cookies are enabled, then click continue.";
	case "continueYes": return "Continue";
	case "noLMSInData": return "LMS not responding";
	case "opening": return "Opening Course";
	case "cantOpen": return "The course was unable to open a new window.<br>Most likely this is caused by your browser blocking pop-up windows.<br>Please disable pop-up blocking and restart the course.";
	case "isItClosed": return "If you have closed the course window, click Continue.";
	case "closeWindowOK": return "Bookmark and session data saved.<br><br>It is now safe to close this window.";
	case "errorPhase": return "Error: Phase=";
	case "errorCode": return " Code=";
	case "reloadError": return "Reloading this page has caused the course to abort.<br>";
	case "noServerInit": return "Initialization failed to retrieve server data.<br>Please close this window and try again.<br>If problems persist, contact your course administrator.<br>";
	case "noServerData": return "Failed to retrieve server data.<br>Please close this window and try again.<br>If problems persist, remove the file association for file type of jsp<br>or contact your course administrator.<br>";
	case "saveDataError": return "Server encountered a problem saving data.<br> You may be able to recover from this error by restarting the course, selecting to recover saved data, allowing the course window to complete loading, then exit the course.<br>If this problem persists, please contact your course administrator.<br>";
	case "detectedError": return "An error has occurred. Please note the error message and take appropriate action.";
	case "pressSend": return "Please press SEND to report this error.";
	case "sendButton": return "SEND";
	case "sendOK": return "\nYour submission is about to be sent.\n\nClick OK to submit.\n\nClick CANCEL to cancel.";
	case "submitOnce": return "Send previously processed";
	default : return "Message not found";

//	case "bookmarkFound": return "A bookmark has been saved from a previous session of this course. Would you like to continue from the bookmark or start at the beginning?";
//	case "bookmarkYes": return "Go to bookmark";
//	case "bookmarkNo": return "Start at beginning of course";
//	case "clickContinue": return "Click continue to start course.";
//	case "setBookmark": return "Would you like to set a bookmark?";
//	case "setBookmarkYes": return "Update bookmark";
//	case "setBookmarkNo": return "Do not update bookmark";
//	case "txtmsg013": return "Saving Data and updating bookmark.";
//	case "txtmsg014": return "Saving Data without updating bookmark";
//	case "dataSaved": return "Data Saved";
//	case "txtmsg016": return "Saving Data";
//	case "noCookies": return "Your browser does not appear to accept cookies.<br>This course uses cookies to temporarily save data.<br>Please enable cookies now (refer to your browser's help on setting cookies), then click Continue.<br>Clicking Continue without enabling cookies increases the risk of lost data.";
//	case "continue": return "Continue";
//	case "recoverDataFound": return "Recovery data has been detected.<br>If your last session was terminated without saving data, it may be possible to recover the session.<br>If you would like to attempt to recover this data click Recover, otherwise click Skip.";
//	case "recoverYes": return "Recover";
//	case "recoverNo": return "Skip";
//	case "errorSaving": return "Error saving data";
//	case "errorClosing": return "Error closing session";
//	case "openStageFrameError": return "A problem with the frames was encountered.";
//	case "txtmsg050": return "Response from Server not received. Please wait.";
//	case "txtmsg051": return "Retrying operation.";
//	case "txtmsg106": return "A problem has been detected during initialization.<br>Please close this window and try again.<br>If problems persist, contact your course administrator.";
//	case "txtmsg107": return "The bookmark data was invalid.<br>Please close this window and restart the course without using the bookmark.<br>If problems persist, contact your course administrator.<br>";
//	case "txtmsg108": return "Error setting data.<br>Please contact your course administrator.<br>";
//	case "txtmsg109": return "Error sending data.<br>Please contact your course administrator.<br>";
//	case "txtmsg110": return "Server failed to acknowledge receipt of data.<br> You may be able to recover from this error by restarting the course, selecting to recover saved data, allowing the course window to complete loading, then exit the course.<br>If this problem persists, please contact your course administrator.<br>";
//	case "txtmsg111": return "Server encountered a problem saving data.<br> You may be able to recover from this error by restarting the course, selecting to recover saved data, allowing the course window to complete loading, then exit the course.<br>If this problem persists, please contact your course administrator.<br>";
//	case "txtmsg112": return "Error setting data.<br>Please close this window and try again.<br>If problems persist, contact your course administrator.<br>";
//	case "txtmsg113": return "Unable to save data.<br>Your browser does not appear to be set to allow cookies.<br>If you continue to have problems, please contact your course administrator.<br>";


  }

}
