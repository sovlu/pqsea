//*****************************************************************************
// Copyright 2003, 2004, 2005 Hitachi Data Systems                            *
// Developed by Clifford Hopwood, Hitachi Data Systems                        *
//*****************************************************************************
// last revision 2006.06.05
//*****************************************************************************
// Controls:                                                                  *
//  -  initialization                                                         *
//  -  course exit                                                            *
//*****************************************************************************


var lmsVersion = "2.0";
var toReportError = "cbthelp@hds.com";
var scoLoc = "/lesson/index.htm";  // location of content
var validBrowser = "ie5;ns6";	// options in browser.js ";" deliniated
var cbtMode = true;		// allow running as cbt
var wbtMode = true;		// allow runnig as wbt
var traceMode = true;		//trace / don't trace


//**********************************
//   do not edit below this line   *   
//**********************************

var isWBT = (document.location.protocol.substr(0,4).toLowerCase() == "file") ? false : true ;

var theWin = parent.window;
var inFrame = theWin.fromLMS;	// dom for data from LMS
var outFrame = theWin.toLMS;	// dom for data to LMS
var outForm = outFrame.document.lms_request;
var lmsURL = "";
var lmsSID = "";
var stageName = "stage";	// dom for player
var cmi = new Array();		// cmi is data model
var startDate = 0;		// used to calculate session_time
var cookieTitle = "";		// updated by content load
var maxRetries = 90;		//default value for retries
var retries = 0;		//count for function retries
var maxResend = 2;		//default value for resend
var resend = 0;			//count for retransmitting on error
var submitOK = false;		//can send error report form

var InitState = false;		//LMSInitialised
var FinishState = false;	//LMSFinished
var CommitState = true;		//no LMSSetValue since last LMSCommit

var initialized = false;	//ensure lms and cbt are initialized
var lmsDataOK = false;		//data from lms is available
var stageSet = false;		//tracks "stage" (course) window
var recoverData = false;	//if true then get data from cookie

var procTrace = "";		//LMS processes trace

var currentProc = "";		//current LMS process pending complete
var queuedProc = "";		//pending LMS processes

var defaultStart = "";

function coreInit() {
	this.student_id = "undefined";
	this.student_name = "undefined";
	this.output_file = "";
	this.credit = "";
	this.lesson_location = "";
	this.lesson_status = "";
	this.lesson_mode = "";
	this.path = "";
	this.score = "";
	this.time = "00:00:00";
	this.session_time = "00:00:00";
	this.entry = "";
}


function init() {		//checks browser version and cookie setting
	if ((isWBT && wbtMode) || (!isWBT && cbtMode)) {
		if (browserSupported()) {
			writeLayer("headEl",say("keepOpen"));
			writeLayer("statusEl",say("connect"));
		}
		else {
			errorCode = 1;
			handleError("init",errorCode);
		}
		writeLayer("headEl",say("keepOpen"));
		var errorCode = 0;
		if (!initialized) {
			parent.resizeTo(600,600);
			writeLayer("statusEl",say("init"));
			cmi.core = new coreInit();
			initialized = (isWBT) ? lmsInit(): cbtInit();
			if (initialized) {
				retries = (isWBT) ? maxRetries : 10;
				writeLayer("statusEl",say("checkPopup"));
				var text = "<br>|&nbsp;<a href='javascript:;' onClick='waitForData()'>" + say("continueYes") + "</a>&nbsp;|";	
				writeLayer("promptEl",text);
			}
			else {
				errorCode = 4;
			}
		}
		else {
			errorCode = 2;
		}
		if (errorCode > 0) {
			handleError("init",errorCode);
		}
	}
	else {
		var mode = (isWBT) ? "WBT" : "CBT";
		alert("This course can not be run as a " + mode + ".");
		window.close();
	}
}

function browserSupported() {	//return logical value for support of browser
	var browserFound = false;
	var iSeparate = ";";
	var tempArray = new Array();
	tempArray = validBrowser.split(iSeparate);
	for (i = 0; i < tempArray.length; i++) {
		if(eval(tempArray[i])) { 	//value in browser.js
			browserFound = true;
		}
	}
	return browserFound;
}

function lmsInit() {
	var valState = false;
	var queryString = parent.location.search;		// gets session data from search param
	lmsURL = getValue("aicc_url",queryString);
	lmsURL = unescape(lmsURL.replace(/\+/g, " "));
	lmsSID = getValue("aicc_sid",queryString);
	if(lmsURL != "" && lmsSID !="") {
		if (lmsSID.length > 0) {
			valState = true;
			outForm.action = lmsURL + "/lms";
			outForm.target = inFrame.name.toString();
			outForm.version.value = lmsVersion;
			outForm.session_id.value = lmsSID;
			outForm.command.value = "getparam";
			outForm.method = "POST";
			outForm.submit();
			retries = maxRetries;
			setTimeout("pullLmsData()",1000);
		}
	}
	return valState;
}

function cbtInit() {
//	cmi.core.lesson_location = 0;
	cmi.core.score = 0;
	cmi.core.lesson_status = "incomplete";
	lmsDataOK = true;
	return lmsDataOK;
}

function getValue(key , string ){
	var i = string.indexOf(key);
	var tStr = string.substring(i,string.length );
	var j = tStr.indexOf("&");
	if( j == -1 ){
		j = tStr.length;
	}
	tStr = tStr.substring( tStr.indexOf(key), j  );
	var val = tStr.substring( tStr.indexOf("=") +1 , tStr.length );
	return val;
}

function pullLmsData() {
	var lmsStr = inFrame.document.body.innerHTML;
	lmsStr = lmsStr.toLowerCase();
	if (lmsStr.indexOf("lesson_location=") < 0) {
		if (retries-- > 0) {
			setTimeout("pullLmsData()",1000);
		}
	}
	else {
		cmi.core.student_id = extractLmsData(lmsStr,"student_id=");
		cmi.core.student_name = extractLmsData(lmsStr,"student_name=");
		cmi.core.output_file = extractLmsData(lmsStr,"output_file=");
		cmi.core.credit = extractLmsData(lmsStr,"credit=");
		cmi.core.lesson_location = extractLmsData(lmsStr,"lesson_location=");
		cmi.core.lesson_status = extractLmsData(lmsStr,"lesson_status=");
		if(cmi.core.lesson_status.indexOf(",") > -1) {
			var inStr = cmi.core.lesson_status;
			var inStrSep = inStr.indexOf(",");
			cmi.core.entry = inStr.substring(inStrSep+1,inStr.length);
			cmi.core.lesson_status = inStr.substring(0,inStrSep);
		}
		cmi.core.path = extractLmsData(lmsStr,"path=");
		cmi.core.score = extractLmsData(lmsStr,"score=");
		cmi.core.time = extractLmsData(lmsStr,"time=");
		cmi.core.lesson_mode = extractLmsData(lmsStr,"lesson_mode=");
		lmsDataOK = true;
	}
}

function extractLmsData(inStr,el) {
	var rn = "\r\n";
	if (inStr.indexOf(rn) == -1) {
		rn = " ";
	}
	if (inStr.indexOf(el) < 0) {
		val = "";
	}
	else {
		var valStart = inStr.indexOf(el)+el.length;
		var val = inStr.substring(valStart,inStr.length);
		val = val.substring(0,val.indexOf(rn));
		return val;
	}
}

function setEntry() {		//set entry mode
	var errorCode = 0;
	var statusFirst = cmi.core.lesson_status.substring(0,1);
	if (statusFirst.length > 0) {
		statusFirst = statusFirst.toLowerCase();
		if (statusFirst != "n") {
			last_location = cmi.core.lesson_location;
			if (statusFirst == "i" || statusFirst == "p" || statusFirst == "c") {
				cmi.core.entry = "resume";
			}
			else {
				cmi.core.entry = "";
			}
		}
		else {
			if (cmi.core.entry == "") {
				recoverData = true;
			}
  		}
	}
	else {
		if (retries-- > 0) {
			setTimeout("setEntry()",1000);	//wait 1 second and try again
		}
		else {
			errorCode = 1;
			handleError("setEntry",errorCode);
		}
	}
}

function waitForData() {
	if(lmsDataOK) {
		writeLayer("statusEl",say("getData"));
		writeLayer("promptEl","");
		setEntry();
		setTimeout("launchSCO()",500);
	}
	else {
		if (retries > 0) {
			setTimeout("waitForData()",500);
		}
		else {
			errorCode = 1;
			handleError("waitForData",errorCode);
		}
	}
}

function launchSCO() {
	stageURL = parent.document.location.toString();
	stageURL = stageURL.substring(0,stageURL.lastIndexOf("/"));
	stageURL += scoLoc;
	stageWin = window.open(stageURL,stageName,'scrollbars=auto,top=0,left=0,width=800,height=600');
	stageSet = true;
	startDate = new Date().getTime();
	writeLayer("statusEl",say("opening"));
	writeLayer("promptEl","");
	retries = 5;
	setTimeout("testForStage()",1000);
}

function testForStage() {	// tests for presence of course window
	if (!stageWin) {
		if (retries-- > 0) {	// try again a few times
			setTimeout("testForStage()",1000);
		}
		else {		// can't find the course window
			writeLayer("statusEl",say("cantOpen"));
		}
	}
	else { 		// course window found
		stageOpened();
		if (!stageWin.cookieTitle) {
			cookieTitle = "unknown";
		}
		else {
			cookieTitle = stageWin.cookieTitle;
		}
		if (document.cookie.indexOf(stageWin.cookieTitle) != -1) {
			cookieIsSet = true;
			if (!isWBT) {
				cmi.core.lesson_location = getCookieData('Lesson_Location');
				cmi.core.lesson_status = getCookieData('Lesson_Status');
				cmi.core.entry = "resume";
				cmi.core.score = getCookieData('Score');
				cmi.core.time = validFormatTime(getCookieData('Time'));
			}
			else {
				if (recoverData) {
					cmi.core.entry = "";
					setRecoverData();
				}
			}
		}
		else {
			cmi.core.lesson_location = defaultStart;
		}
	}
}

function setRecoverData() {
	cmi.core.lesson_mode = "recover";
	cmi.core.lesson_location = getCookieData('Lesson_Location');
	cmi.core.lesson_status = getCookieData('Lesson_Status');
	cmi.core.score = getCookieData('Score');
	cmi.core.time = getCookieData('Time');
}

function stageOpened() {	// now that the course window is opened...
	parent.resizeTo(550,300);
	writeLayer("statusEl",say("isItClosed"));
	var text = "<br>|&nbsp;<a href='javascript:;' onClick='stageClosed()'>" + say("continueYes") + "</a>&nbsp;|";	
	writeLayer("promptEl",text);
}

function stageClosed() {	//called from course when course window is closed
	setTimeout("stageClosed2()",500);
	//parent.resizeTo(800,600);
}

function stageClosed2() {
	if(stageWin.closed) {
		if(stageSet) {
			stageSet = false;
			window.focus();
		}
		writeLayer("headEl",say("closeWindowOK"));
		writeLayer("statusEl","");
		writeLayer("promptEl","");
	}
	else {
		stageWin.focus();
	}
}

function closeSession() {	//final step in ending session
	setCookieData();
	writeLayer("headEl",say("closeWindowOK"));
	writeLayer("statusEl","");
	writeLayer("promptEl","");
}

function apiClosed() {		//close course window if main window closed
	if (!cookiesSaved) {
		setCookieData();
	}
	if (stageSet && !stageWin.closed) {
		stageWin.stageAbort = true;
		stageWin.close();
	}
}


// ********************** computations ****************************


function setVar(el,val) {
	eval(el + "= val");
}

function getVar(el) {
	eval("val = " + el);
	return val;
}


function handleError(func,code,astr) {	//actions to take on code detected errors
	submitOK = true;
	var abend = true;
	var text = "";
	switch (func) {
		case "init":
			switch (code) {
				case 1:
					parent.document.location = "error_unsupportedbrowser.html";
					break;
				case 2:
					text = say("reloadError") + say("errorPhase") + func + say("errorCode") + code;
					break;
				case 4:
					text = say("noServerInit") + say("errorPhase") + func + say("errorCode") + code;
					break;
				default:
					text = say("errorPhase") + func + say("errorCode") + code;
			}
			break;
		case "getLastLoc":
			switch (code) {
				case 1:
					text = say("noServerData") + say("errorPhase") + func + say("errorCode") + code;
					break;
				default:
					text = say("errorPhase") + func + say("errorCode") + code;
			}
			break;
		case "waitForData":
			text = say("noLMSInData") + say("errorPhase") + func + say("errorCode") + code;
			break;
		case "LMSCommit":
			text = say("saveDataError") + say("errorPhase") + func + say("errorCode") + code;
			break;
		case "LMSFinish":
			text = say("saveDataError") + say("errorPhase") + func + say("errorCode") + code;
			break;
		default:
			text = say("errorPhase") + func + say("errorCode") + code;
	}
	if (text.length > 0) {
		writeLayer("statusEl",text);
		if (abend) {
			submitOK = true;
			setObjBG("statusEl","FF4444");
			writeLayer("headEl",say("detectedError"));
			var textRpt = say("pressSend") + "<form ENCTYPE='text/plain' NAME='ErrorReport' METHOD='POST' ACTION='mailto:" + toReportError + "?subject=HDS Course Error' onSubmit='return submitForm()'>";
			textRpt += "<input type='hidden' name='data' value='";
			textRpt += "Error " + code + " detected in " + func + " running as ";
			textRpt += (isWBT) ? "WBT (" + parent.location.search + ")." : "CBT.";
			textRpt += "\r\n LMS URL: " + lmsURL;
			textRpt += "\r\n LMS SID: " + lmsSID;
			textRpt += "\r\n" + cookieTitle;
			textRpt += "\r\n [CORE]";
			textRpt += "\r\n Student ID = " +  cmi.core.student_id;
			textRpt += "\r\n Student Name = " + cmi.core.student_name;
			textRpt += "\r\n Output File = " +  cmi.core.output_file;
			textRpt += "\r\n Credit = " +  cmi.core.credit;
			textRpt += "\r\n Lesson Location = " +  cmi.core.lesson_location;
			textRpt += "\r\n Lesson Status = " +  cmi.core.lesson_status;
			textRpt += "\r\n Path = " +  cmi.core.path;
			textRpt += "\r\n Score = " +  cmi.core.score;
			textRpt += "\r\n Time = " +  cmi.core.time;
			textRpt += "\r\n Session Time = " +  cmi.core.session_time;
			textRpt += "\r\n result: " + astr;
			textRpt += "\r\n trace: " + procTrace;
			textRpt += "'>";
			textRpt += "<input type='submit' value='" + say("sendButton") + "'></form>";
			setObjBG("promptEl","FFFFFF");
		}
		parent.resizeTo(600,600);
		writeLayer("promptEl",textRpt);
	}
}

function submitForm() {
	if (submitOK == true) {
		if (confirm(say("sendOK"))) {
			submitOK = false;
			return true;
		}
		else {
			return false;
		}
	}
	else { 
		writeLayer("promptEl",say("submitOnce"));
	}
}


