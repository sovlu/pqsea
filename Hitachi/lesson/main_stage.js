//*****************************************************************************
// Copyright 2003-2006 Hitachi Data Systems                                   *
// Developed by Clifford Hopwood, Hitachi Data Systems                        *
//*****************************************************************************
// last revision 2006.01.18
//*****************************************************************************
// Controls:                                                                  *
//  - preloading images used in skins                                         *
//  - making menuObjects from definition in course.js                         *
//  - initial loading of menu                                                 *
//  - menu actions                                                            *
//  - loading course pages                                                    *
//*****************************************************************************

var devMode = false;		// development mode

//var undefined;
var recovery = false;		// state of recovery operation
var initLoaded = 2;		// count for banner and menu onload
var stageAbort = false;		// set by opener frameset unload
var stageActive = false;	// state of player window

var score = " ";			// session variable - assessment final percent
var ascore = 0;			// assessment questions correct
var apiType = "";		// api AICC or SCORM
var questions = 0;
var questCount = 0;		// assessment question count
var attempted = false;		// assessment taken
var isFirst = true;		// assessment first question

var cookieTitle = "";		// to set cookie name
var tempDataSaved = false;	// state of temporary data saved
var lesson_status = "incomplete";	// session variable -
var last_location = "";		// session variable - bookmark value
//var session_time = "";		// session variable - time spent
//var lesson_score = 0;
var startDate = 0;		// used to calculate session_time

var retries = 0;		// count for function retries
var retryEntry = 0;

var iSeparate = ";";		// character which separates pages in sequence

var currentPage = 0;		// tracks.sequence in a topic
var currentActive = 0;		// tracks menu item
var menuObj = new Array();		// array to build menu
var previousActive = -1;


var api = null;			// var to hold DOM location of api

var isWBT = (document.location.protocol.substr(0,4).toLowerCase() == "file") ? false : true ;
var baseURL = getBase(this.location);


function getBase(theURL) {
	var urlString = theURL.toString();
	urlString = urlString.substring(0,urlString.lastIndexOf("/")+1);
	return urlString;
}

// ****************************************************************
// start initialize functions (only used on startup
// ****************************************************************

function findAPI(win) {
	while ( (win.API == null) && (win.parent != null) &&  (win.parent != win) ) {	// Check to see if the window (win) contains the API	
		if (retries-- < 0) {								// if the window (win) does not contain the API and
//         alert("Error finding API -- too deeply nested.");				// the window (win) has a parent window and the parent window
	return null;									// is not the same as the window (win)
		}
		win = win.parent;		// set the variable that represents the window being being searched to be the parent of the current window then search for the API again
	}
	return win.API;
}

function getAPI() {
	var theAPI = findAPI(window);	// start by looking for the API in the current window
	if ( (theAPI == null) && (window.opener != null) && (typeof(window.opener) != "undefined") ) {   // if the API is null (could not be found in the current window) and the current window has an opener window
		retries = 7;
		theAPI = findAPI(window.opener);	// try to find the API in the current window's opener
	}
	return theAPI;
}

function doInitialize(aStr) {
	if (getAPI() != null) {
		return api.LMSInitialize(aStr);
	}
}

function doGetValue(aVar) {
	if (getAPI() != null) {
		return api.LMSGetValue(aVar);
	}
}

function doSetValue(aVar,aVal) {
	if (getAPI() != null) {
		return api.LMSSetValue(aVar,aVal);
	}
}

function doCommit(aVal) {
	if (getAPI() != null) {
		return api.LMSCommit(aVal);
	}
}

function doGetDiagnostic(aVal) {
	if (getAPI() != null) {
		return api.LMSGetDiagnostic(aVal);
	}
}

function doGetLastError() {
	if (getAPI() != null) {
		return api.LMSGetLastError();
	}
}

function doGetErrorString(aVal) {
	if (getAPI() != null) {
		return api.LMSGetErrorString(errornumber);
	}
}

function doFinish(aVal) {
	if (getAPI() != null) {
		return api.LMSFinish("");
	}
}

function stageInit() {		//initializes course frames
	retries = 7;
	api = getAPI();
	if (getAPI() != null) {
		apiType = (doGetValue("cmi.core.score.raw") != undefined) ? "SCORM" : "AICC";
		if (doInitialize("") == "true") {
			if (framesLoaded()==1) {
				setTimeout('stageInit()',5000);
			}
			else if (framesLoaded()==3) {
				alert(say("openStageFrameError"));
				stageClose();
			}
			else if (framesLoaded()==0) {
//revised 20051219
				if (courseCode) {
					cookieTitle = courseCode;
//				if (textMenuRoot) {
//					contentTitle = textMenuRoot;
				}
				else {
					cookieTitle = "unknown";
				}
			}
			preLoadMenuImages();
			preLoadBannerImages();
			menuObjDef();
			if (!devMode) {
				for (i=0; i<frames.length;i++) {
					noRClicks(frames[i]);	//see browser.js
				}
			}
			stageActive = true;
			retryEntry = (isWBT)? 30 : 15;
			setTimeout('stageEntry()',1000);
		}
		else {
			// Alert the user that Initialize failed
			writeLayer("promptEl",say("noInitialize"),"courseFrame");
		}
 	 }
	 else {
		// Alert the user that the API Adapter could not be found
		writeLayer("promptEl",say("noAPI"),"courseFrame");
 	 }
}

function stageEntry() {
	if (doGetValue("cmi.core.lesson_staus") == "" && retryEntry-- > 0) {
alert("saved location = " + doGetValue("cmi.core.lesson_location"));
		setTimeout('stageEntry()',1000);
	}
	else {
		startDate = new Date().getTime();
		var text = "";
		var courseEntry = doGetValue("cmi.core.entry").substring(0,1);
		if (doGetLastError() == "0") {
			switch (courseEntry) {
				case "r":
					if (doGetValue("cmi.core.lesson_status") == "completed") {
						text += say("previouslyCompleted");
						text += "<br><br>";
					}
					if (doGetValue("cmi.core.lesson_location") != "") {
						text += say("bookmarkFound");
						text += "<br><br>|&nbsp;<a href='javascript:;' onClick='parent.entryNormal(1)'>" + say("bookmarkYes") + "</a>&nbsp;|";	
						text += "&nbsp<a href='javascript:;' onClick='parent.entryNormal(0)'>" + say("bookmarkNo") + "</a>&nbsp;|";	
						writeLayer("promptEl",text,"courseFrame");
					}
					else {
						entryNormal(0);
					}
					break;
				case "a":
					entryNormal(0);
					break;
				case "":
					if (doGetValue("cmi.core.lesson_mode") == "recover" && doGetValue("cmi.core.lesson_location") != "") {
						text += say("recoverDataFound");
						text += "<br><br>|&nbsp;<a href='javascript:;' onClick='parent.entryNormal(1)'>" + say("recoverYes") + "</a>&nbsp;|";
						text += "&nbsp;<a href='javascript:;' onClick='parent.notRecover()'>" + say("recoverNo") + "</a>&nbsp;|";	
						writeLayer("promptEl",text,"courseFrame");
					}
					else {
						if (doGetValue("cmi.core.lesson_location") != "") {
							text += say("bookmarkFound");
							text += "<br><br>|&nbsp;<a href='javascript:;' onClick='parent.entryNormal(1)'>" + say("bookmarkYes") + "</a>&nbsp;|";
							text += "&nbsp<a href='javascript:;' onClick='parent.entryNormal(0)'>" + say("bookmarkNo") + "</a>&nbsp;|";
							writeLayer("promptEl",text,"courseFrame");
						}
						else {
							entryNormal(0);
						}
					}
					break;
				default: entryNormal(0);
			}
		}
		else {
			text += doGetLastError("") + " ";
			text += say("coreEntryError");
			writeLayer("promptEl",text,"courseFrame");
		}
	}
}

function notRecover() {			//retrieves temporary data from cookie
	doSetValue("cmi.core.lesson_location","");
	doSetValue("cmi.core.lesson_status","incomplete");
	if (apiType == "SCORM") { 
		doSetValue("cmi.core.score.raw","");
	}
	else {
		doSetValue("cmi.core.score","");
	}		
	doSetValue("cmi.core.session_time","");
	entryNormal(0);
}

function entryNormal(loc) {
	switch (loc) {
		case 0:
			last_location = "0x0";
			break;
		case 1:
			last_location = doGetValue("cmi.core.lesson_location");
			if(last_location.toString().indexOf("x") < 0) {
				last_location = "0x0";
			}
			break;
		default:
			last_location = "0x0";
	}
	var tempArray = new Array();
	tempArray = last_location.split("x");
	currentActive = parseInt(tempArray[0]);
	currentPage = parseInt(tempArray[1]);
	if (isNaN(currentActive) || isNaN(currentPage)) {
		writeLayer("promptEl",say("noLocation"),"courseFrame");
		currentActive = 0;
		currentPage = 0;
	}
	if (menuObj[currentActive].type == "assessment") {
		currentPage = 0;
	}
	restoreSeq = currentPage;
	if (doGetValue("cmi.core.lesson_status") != "completed") {
		doSetValue("cmi.core.lesson_status","incomplete");
	}
	score = (apiType == "SCORM") ? doGetValue("cmi.core.score.raw","") : doGetValue("cmi.core.score","");
	lesson_status = doGetValue("cmi.core.lesson_status");
	writeLayer("promptEl","","courseFrame");
	retries = 60;
	if(makeMenu() && makeBanner()) {
		setTimeout("delayLoadPage()",500);
	}
	else {
		setTimeout("checkMenuBanner()",500);
	}
}

function checkMenuBanner() {
	if (retries-- > 0) {
		if(makeMenu() && makeBanner()) {
			retries = 60;
			setTimeout("delayLoadPage()",500);
		}
		else {
			setTimeout("checkMenuBanner()",500);
		}
	}
	else {
		writeLayer("promptEl",say("noPlayer"),"courseFrame");

	}
}

function delayLoadPage() {
	if (bannerFrame.document.body.innerHTML.length > 300 && menuFrame.document.body.innerHTML.length > 300) {
		changeMenu(currentActive);
		clickMenuObj(currentActive);
		loadPage(currentActive,restoreSeq);
	}
	else {
		if (retries-- > 0) {
			setTimeout("delayLoadPage()",1000);
		}
		else {
			writeLayer("promptEl",say("noNavigation"),"courseFrame");
			stageAbort = true;
			stageClose();
		}
	}
}


function framesLoaded() {	// tests if frames exists
	var rc=1;
	var framesFound = false;
	var framesLoaded = true;
	if (parent.frames.length > 1) {
		framesFound = true;
		for (var i = 0; i < parent.frames.length; i++) {
			framesLoaded = (parent.frames[i].document) ? framesLoaded : false;
		}
	}
	if (framesFound && framesLoaded) {
		rc=0;
	}
	else { 
		if (retries == 0) {
			rc=3;
		}
		else {
			rc=2;
			--retries;
			setTimeout('framesLoaded()',1000);
		}
	}
	return rc;
}

// ****************************************************************
// start function used by banner and menu (on initialization)
// ****************************************************************
function loadImage(imgRef,imgFile) {		// preload images and make reference
	eval(imgRef+' = new Image()');
	eval(imgRef+'.src = "'+imgFile+'"');
}

// ****************************************************************
// start button objects
// ****************************************************************

function button( el,imgRef,imgDn,imgUp,imgOv,win ) {	//button object properties
	this.el = el;			//object id
	this.imgRef = imgRef;		//image reference
	this.imgDn = imgDn;		//image src when down - use for disabled in this engine
	this.imgUp = imgUp;		//image src when up
	this.imgState = imgUp;		//current state (for testing)
	this.enabled = true;		//tracking
	this.imgOv = imgOv;		//image src when mouseover
	this.win = win;			//child (window or frame), if any, where object exists (added 9/28/2003)
	this.enable = enableBtn;
	this.disable = disableBtn;
}

// button object methods

function enableBtn() {
	this.enabled = true;
	changeImg(this.el,this.imgRef,this.imgUp,this.win);
}

function disableBtn() {
	this.enabled = false;
	changeImg(this.el,this.imgRef,this.imgDn,this.win);
}

function loadButton(btn,win) {		// loads button image
	var btnEl = eval (btn + ".el");
	var btnWin = eval (btn + ".win");
	var btnImgRef = eval (btn + ".imgRef");
	var btnImgSrc = eval (btn + ".imgUp");
	writeLayer(btnEl,"<img id='" + btnImgRef + "' src='" + eval (btnImgSrc + '.src') + "'>",win);	//see browser.js
}

function setMouseEvent(btn,funcDn,funcOut,funcOver,winName) {	// sets layer events MouseDown, MouseOut, MouseOver
	var btnEl = eval (btn + ".el");
	var btnWin = eval (btn + ".win");
	if (funcDn!='none') { setMouseDown(btnEl,funcDn,btnWin); }
	if (funcOut!='none') { setMouseOut(btnEl,funcOut,btnWin); }
	if (funcOver!='none') { setMouseOver(btnEl,funcOver,btnWin); }
}

function btnOver() {		// changes image on mouseover
	eval ("thisBtn = " + this.id.substring(0,this.id.length-2));
	if (thisBtn.enabled) {
		thisBtn.imgState = thisBtn.imgOv ;
		changeImg(this.id,thisBtn.imgRef,thisBtn.imgState,thisBtn.win);
	}
}

function btnOut() {		// changes image on mouseout
	eval ("thisBtn = " + this.id.substring(0,this.id.length-2));
	if (thisBtn.enabled) {
		thisBtn.imgState = thisBtn.imgUp ;
		changeImg(this.id,thisBtn.imgRef,thisBtn.imgState,thisBtn.win);
	}
}

function btnOverMouse() {		// changes mouse on mouseover
	eval ("thisBtn = " + this.id.substring(0,this.id.length-2));
	if (thisBtn.enabled) {
		setObjMouse(this.id,"hand",thisBtn.win);
//		thisBtn.imgState = thisBtn.imgOv ;
//		changeImg(this.id,thisBtn.imgRef,thisBtn.imgState,thisBtn.win);
	}
}

function btnOutMouse() {		// changes mouse on mouseout
	eval ("thisBtn = " + this.id.substring(0,this.id.length-2));
	if (thisBtn.enabled) {
		setObjMouse(this.id,"auto",thisBtn.win);
//		thisBtn.imgState = thisBtn.imgUp ;
//		changeImg(this.id,thisBtn.imgRef,thisBtn.imgState,thisBtn.win);
	}
}

// ****************************************************************
// start navigation and flow control
// ****************************************************************
function nextSequence(objNo,seq) {	//returns next menu item and page deliniated by iSeparate or -1 if none
	var foundNextSequence = "-1";
	for (var i = objNo; i < menuObj.length; i++) {
		if (i == objNo) {
			var j = seq +1;
		}
		else {
			var j = 0;
		}
		for (var j; j < menuObj[i].pages; j++) {
			if(foundNextSequence == "-1" && menuObj[i].sequence[j] != "") {
				foundNextSequence = i + iSeparate + j;
				j = menuObj[i].pages;
			}
		}
	}
	return foundNextSequence;
}

function nextLevel1(objNo) {	//determines if menu has a following level 1
	foundNextLevel1 = false;
	for (var i = objNo + 1; i < menuObj.length; i++) {
		if(menuObj[i].level == 1) {
			foundNextLevel1 = true;
		}
	}
	return foundNextLevel1;
}

function changeMenu(objNo) {		//opens folder when prev or next crosses boundry
	if (menuObj[objNo].type == "folder") {
		if (menuObj[objNo].state == "closed") {
			openMenuFolder(objNo);
		}
	}
	else if (menuObj[objNo].level ==2) {
		for (var i=objNo ; i > 0 ; i--) {
			if (menuObj[i].type == "folder") {
				if (menuObj[i].state == "closed") {
					openMenuFolder(i);
					i=0;
				}
			}
		}
	}
	setTimeout("updateMenu()",100);
}

function collapseMenu() {
	var currentFolder = -1;
	var changeFlag = false;
	if (menuObj[currentActive].level == 2) {
		for (var i= currentActive ; i > 0 ; i--) {
			if (menuObj[i].type == "folder") {
				currentFolder = i;
				i=0;
			}
		}
	}
	for (var i=0; i < menuObj.length; i++) {
		if (menuObj[i].type == "folder" && i != currentFolder && menuObj[i].state == "opened"){
			closeMenuFolder(i);
			changeFlag = true;
		}
	}
	if (changeFlag) {
		updateMenu();
	}
}

function updateMenu() {		//updates the menu display
	for (var i=0; i<menuObj.length; i++) {
		var objId_img = menuObj[i].id + "_img";
		var objId_txt = menuObj[i].id + "_txt";
		setObjDsp(objId_img,menuObj[i].display,"menuFrame");
		setObjDsp(objId_txt,menuObj[i].display,"menuFrame");
	}
	if (previousActive != currentActive) {
		if (previousActive > -1) {
//			var objId = menuObj[previousActive].id + "_txt";
			var objId = "menuText" + previousActive;
			setObjBG(objId,"transparent","menuFrame");
	
		}
		previousActive = currentActive;
//		var objId = menuObj[currentActive].id + "_txt";
		var objId = "menuText" + currentActive;
		setObjBG(objId,bgMenuActive,"menuFrame");
	}
}

function openMenuFolder(objNo) {		//expands closed folder
	for (var i=objNo + 1; i<menuObj.length; i++) {
		if(menuObj[i].type == "content") {
			menuObj[i].display = "";
		}
		else {
			i = menuObj.length;
		}
	}
	changeImg(menuObj[objNo].id,menuObj[objNo].id + "b","imageMenuFolderOpened","menuFrame");
	menuObj[objNo].state = "opened";
	setTimeout("updateMenu()",100);
}

function closeMenuFolder(objNo) {		//collapses open folder
	for (var i=objNo + 1; i<menuObj.length; i++) {
		if(menuObj[i].type == "content") {
			menuObj[i].display = "none";
		}
		else {
			i = menuObj.length;
		}
	}
	changeImg(menuObj[objNo].id,menuObj[objNo].id + "b","imageMenuFolderClosed","menuFrame");
	menuObj[objNo].state = "closed";
	setTimeout("updateMenu()",100);
}

function loadPage(objNo,seq) {		//loads course frame, updates banner and disables Prev or Next buttons if appropriate
	currentActive = objNo;
	currentPage = seq;
	var newPage = baseURL + basepathContentPages + menuObj[objNo].basepath + "/" + menuObj[objNo].sequence[seq];
	writeLayer("displayTitle","<span class='topicTitle'> " + menuObj[objNo].title + " </span>","bannerFrame");
	writeLayer("displayPage","<span class='topicPage'> page " + (currentPage + 1) + " of " + (menuObj[objNo].pages + "</span>"),"bannerFrame");
	courseFrame.location.replace(newPage);
	if (autoCollapse) {
		collapseMenu();
	}
	if (currentActive == 0 && currentPage == 0) { 
		buttonPrev.disable();
	}
	else if (!buttonPrev.enabled) {
		buttonPrev.enable();
	}
	if (nextSequence(objNo,seq) == "-1") {
		buttonNext.disable();
	}
	else if (!buttonNext.enabled) {
		buttonNext.enable();
	}
	if (menuObj[currentActive].type == "assessment") {
		if (currentPage > 0) {
			buttonPrev.disable();
			if (currentPage + 1 != menuObj[currentActive].pages) {
				buttonNext.disable();
			}
		}
		if (currentPage == 0) {
			isFirst = true;
			if (lesson_status == "completed" && score != "") {
				alert(say("previousScore") + " " + score + "%");
			}
		}
	}
	last_location =  currentActive + "x" + currentPage;
	doSetValue("cmi.core.lesson_location",last_location);
}

// ****************************************************************
// start score control
// ****************************************************************
function resetScore() {		//resets assessment score and other setting - called first page of assessment
	ascore = 0;
	questCount = 0;
	attempted = false;
	isFirst = false;
}

function computeScore(){
	var isStatus = doGetValue("cmi.core.lesson_status");
	if(questCount != 0) {
		if (typeof minScore == "undefined") {
			minScore = "0%";
		}
		if (minScore == "na" || minScore == "NA") {
			score = " ";
			isStatus = "completed";
		}
		else if (minScore.lastIndexOf("%") > -1) {
			score = Math.round( 100*(ascore/questCount));
			if (score >= parseFloat(minScore.substring(0,minScore.lastIndexOf("%")))) {
				isStatus = "completed";
			}
		}
		else {
			score = ascore;
			if (ascore >= parseInt(minScore)) {
			isStatus = "completed";
			}
		}
	}
	else {
		score = " ";
		isStatus = "completed";
	}
	attempted=true;
	if (apiType == "SCORM") {
		doSetValue("cmi.core.score.raw",score);
	}
	else {
		doSetValue("cmi.core.score",score);
	}
	doSetValue("cmi.core.lesson_status",isStatus);
	lesson_status = isStatus;
	doSetValue("cmi.core.session_time",computeTime());
	if (doCommit("")!="true") {
		writeLayer("promptEl",say("errorSaving"),"courseFrame");
	}
	return score;
}

// ****************************************************************
// start close
// ****************************************************************
function stageClose() {				// called from frameset unload
	if (stageAbort) {
		window.close();
	}
}

// ****************************************************************
// start functions called from menu
// ****************************************************************
function clickMenuObj(objNo) {		//menu object clicked
	if (menuObj[objNo].type == "external") {
		window.open(menuObj[objNo].basepath,'External','scrollbars=yes,top=0,left=0,width=800,height=600')
	}
	else {
		if (menuObj[objNo].type == "folder") {
			if (menuObj[objNo].state == "closed") {
				openMenuFolder(objNo);
			}
			else {
				closeMenuFolder(objNo);
			}
		}
		else {
			loadPage(objNo,0);
		}
		setTimeout("updateMenu()",100);
	}
}

// ****************************************************************
// start functions called from banner
// ****************************************************************
function doLogo(){
  	hdsWin = window.open(logoPage);
}

function doHelp(){
	if (buttonHelp.enabled) {
		window.open('help.htm','help','scrollbars=yes,top=0,left=0,width=700,height=500')
	}
}

function doGloss(){
	if (buttonGloss.enabled) {
		window.open('glossary.htm','glossary','scrollbars=yes,top=0,left=0,width=700,height=400');
	}
}

function doMenuAC() {
	if (buttonMenuAC.enabled) {
		if (buttonMenuAC.imgState == buttonMenuAC.imgUp) {
			autoCollapse = false;
			buttonMenuAC.imgState = buttonMenuAC.imgDn;
			changeImg(this.id,buttonMenuAC.imgRef,buttonMenuAC.imgState,buttonMenuAC.win);
		}
		else if (buttonMenuAC.imgState == buttonMenuAC.imgDn) {
			autoCollapse = true;
			buttonMenuAC.imgState = buttonMenuAC.imgUp ;
			changeImg(this.id,buttonMenuAC.imgRef,buttonMenuAC.imgState,buttonMenuAC.win);
		}
	}
}

function doPrev(){
	if (buttonPrev.enabled) {
		var tempM = currentActive;
		var tempP = currentPage;
		if (--tempP < 0) {
			if(--tempM < 0) {
				doStart();		// should never go there, but just incase
			}
			else {
				changeMenu(tempM);
				currentActive = tempM;
				if (menuObj[tempM].type == "assessment") {
					currentPage = 1;
				}
				else { 
					currentPage = menuObj[tempM].pages;
				}
				doPrev();
			}
		}
		else {
			if (menuObj[tempM].sequence[tempP] == "") {
				changeMenu(tempM);
				currentActive = tempM;
				currentPage = tempP;
				doPrev();
			}
			else {
				loadPage(tempM,tempP);
			}
		}
	}
}

function doNext(){
	var objId = menuObj[currentActive].id;
  	if (buttonNext.enabled) {
		tempText = nextSequence(currentActive,currentPage);
		var tempArray = new Array();
		tempArray = tempText.split(iSeparate);
		tempArray[0] = parseInt(tempArray[0]);
		tempArray[1] = parseInt(tempArray[1]);
		if (tempArray[0] > -1) {
			if (tempArray[0] != currentActive) {
				changeMenu(tempArray[0]);
			}
			loadPage(tempArray[0],tempArray[1]);
		}
	}
}

function doExit() {
	if (stageActive) {
		if (getAPI() != null) {
			doSetValue("cmi.core.session_time",computeTime());
			if (doCommit("")!="true") {
				writeLayer("promptEl",say("errorSaving"),"courseFrame");
			}
			if (doFinish("")!="true") {
				writeLayer("promptEl",say("errorClosing"),"courseFrame");
			}
		}
		stageActive = false;
	}
	if (!window.closed) {
		window.close();
	}
}

// ****************************************************************
// start trap functions (should never be used)
// ****************************************************************

function doEnd() {		//this function should never be reached, but provides a safety net
	alert("End of Course");
}

function doStart() {		//this function should never be reached, but provides a safety net
	alert("Start of Course")
}

// ****************************************************************
// start date and time functions
// ****************************************************************

function computeTime(){		//returns time in hh:mm:ss format spent in current session
	if (startDate != 0){
		var currentDate = new Date().getTime();
		var elapsedSeconds = ( Math.round((currentDate - startDate) / 1000) );
		var formattedTime = convertToFormat( elapsedSeconds );
	}
	else{
		formattedTime = "00:00:00";
	}
	return formattedTime;
}


function convertToFormat(t) { 	//returns time in hh:mm:ss format from provided msec 
	var x=3600;
	var y=60;
	var h=Math.round(t/x - t%x/x)+'';
	var m=Math.round((t-h*x)/y-(t-h*x)%y/y)+'';
	var s=Math.round(t-h*x-m*y)+'';
	if (h.toString().length == 1) h='0'+h;
	if (m.toString().length == 1) m='0'+m;
	if (s.toString().length == 1) s='0'+s;
	formattedTime = h+":"+m+":"+s;
	return formattedTime ;
}

function convertToMS(s) {	//returns time in msec from provided hh:mm:ss
	if (s.indexOf(":") > 0) {
		var h = parseInt(s.substring(0,s.indexOf(":"),10))*60;
		s = s.substring(s.indexOf(":")+1,s.length);
		var m = (parseInt(s.substring(0,s.indexOf(":"),10)) + h) * 60;
		s = parseInt(s.substring(s.indexOf(":")+1,s.length),10) + m;
	}
	else { 
		s = 0;
	}	
	return s;
}

