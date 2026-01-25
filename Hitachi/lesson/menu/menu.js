//*****************************************************************************
// Copyright 2004 Hitachi Data Systems                                        *
// Developed by Clifford Hopwood, Hitachi Data Systems                        *
//*****************************************************************************
// last revision 2005.12.22
//*****************************************************************************
// Controls:                                                                  *
//  - menu                                                                    *
//*****************************************************************************

// ********************** menuFrame ****************************

var basepathMenuImages = "menu/";	// realative path where menu images are located

function preLoadMenuImages() {	//images to preload
// removed 20051219
//  loadImage("imageMenuRoot",basepathMenuImages + "menu_root.gif");
  loadImage("imageMenuPage",basepathMenuImages + "menu_page.gif");
  loadImage("imageMenuFolderOpened",basepathMenuImages + "menu_folder_open.gif");
  loadImage("imageMenuFolderClosed",basepathMenuImages + "menu_folder_closed.gif");
  loadImage("imageMenuExternalLink",basepathMenuImages + "menu_external_link.gif");
  loadImage("imageMenuSpace",basepathMenuImages + "menu_space.gif");
}

function makeMenu() {		//writes menuFrame
  outStr = "<html><head><link rel='stylesheet' href='style/" + styleMenu + "' type='text/css'></head>";
  outStr += "<body background="  + basepathMenuImages + bgMenuImage + " bgcolor=" + bgMenuColor + ">";
// removed 20051219
//  outStr += "<div id='menuRoot_img' class='root_img'> <img src='" + imageMenuRoot.src + "' align='left' border='0' vspace='0' hspace='0'></div>";
//  outStr += "<div id='menuRoot_txt' class='root_txt'>" + textMenuRoot + "</div>";
  for(var i=0; i<menuObj.length; i++) {
	outStr += "<div id='" + menuObj[i].id + "_img' class='" + menuObj[i].type + "_img' style='display:" + menuObj[i].display + "; overflow:none; z-index:1'>";
	outStr += "<a href='javascript:;' onClick='parent.clickMenuObj(" + i + ");'>";
	if (menuObj[i].type == "folder") {
		outStr += "<img id='" + menuObj[i].id + "b' src='" + imageMenuFolderClosed.src + "' align='left' border='0' vspace='0' hspace='0'>";
	}
	else if (menuObj[i].type == "external") {	
		outStr += "<img id='" + menuObj[i].id + "b' src='" + imageMenuExternalLink.src + "' align='left' border='0' vspace='0' hspace='0'>";
	}
	else {
		outStr += "<img id='" + menuObj[i].id + "b' src='" + imageMenuPage.src + "' align='left' border='0' vspace='0' hspace='0'>";
	}
	outStr += "</a></div>";
	outStr += "<div id='" + menuObj[i].id + "_txt' class='" + menuObj[i].type + "_txt' style='display:" + menuObj[i].display + "; overflow:none; z-index:1'>";
	outStr += "<span id='menuText" + i + "'>";
	outStr += "<a href='javascript:;' onClick='parent.clickMenuObj(" + i + ");'>";
	outStr += menuObj[i].title ;
	outStr += "</span>";	
	outStr += "</a></div>";
  }
  outStr += "</body><html>";
  documentWrite("menuFrame.document",outStr);
  return true;
}

function menuItem(type,title,basepath,sequence) {	//makes menu items
  this.id = "menuObj" + menuObj.length;
  this.type = type;
  this.title = title;
  this.basepath = basepath;
  this.sequence = new Array();
  if (sequence) { this.sequence = sequence.split(iSeparate); }
  var pageCount=0;
  if (this.sequence.length > 0) {
	for (var i = 0; i < this.sequence.length; i++) {
		if (this.sequence[i] != "") {
			pageCount++
		}
		else {
			for (var j = i+1; j < this.sequence.length ; j++) {
				if (this.sequence[j] != "") {
					this.sequence[i] = this.sequence[j];
					this.sequence[j] = "";
					pageCount++
				}
			}
		}
	}
  }
  this.pages = pageCount;
  if (type == "content") {
	this.display = "none";
	this.level = 2;
  }
  else { 
	this.display = "";
	this.level = 1;
  }
  this.state = "closed";
// the following was added to support download WBTs to disable normal assessment and direct user to online version
  if (type == "assessment") {
	if (typeof assessOnline == "undefined") {
		assessOnline = true;
	}
	if (assessOnline && !isWBT) {
		this.basepath = "..";
		this.pages = 1;
		this.sequence[0] = "cbt_assessment.html";
	}
  }
// the following was added to support external survey
  if (type == "survey") {
	if (typeof surveyPage == "undefined") {
		surveyPage = "";
	}
	if (surveyPage != "") {
		if (typeof courseCode == "undefined") {
			courseCode = "undefined";
		}
		if (typeof courseTitle == "undefined") {
			courseTitle = "undefined";
		}
// removed 20051219
//		if (courseTitle == "undefined" || courseTitle == "") {
//			courseTitle = textMenuRoot;
//		}
		if (typeof courseRev == "undefined") {
			courseRev = "undefined";
		}
		if (typeof courseLang == "undefined") {
			courseLang = "undefined";
		}
		var courseParam = "?s1="+ escape((isWBT) ? "WBT" : "CBT");
		courseParam += "&s2="+escape(doGetValue("cmi.core.student_name"));
		courseParam += "&s6="+escape(courseCode);
		courseParam += "&s7="+escape(courseTitle);
		courseParam += "&s8="+escape(courseRev+"/"+courseLang);
		
		this.type = "external";
		this.basepath = surveyPage + courseParam;
		this.pages = 1;
		this.sequence[0] = "";
	}
  }
}


