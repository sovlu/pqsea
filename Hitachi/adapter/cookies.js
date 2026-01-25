//*******************************************************************************
// Copyright 2003,2004, 2005 Hitachi Data Systems				*
// Developed by Clifford Hopwood, Hitachi Data Systems				*
//*******************************************************************************
// last revision 2005.12.20
//*******************************************************************************
// Controls:									*
// - cookies									*
//*******************************************************************************

var cookieLife = 90;		// for cbt, number of days bookmark is retained
var cookieIsSet = false;	// cookie data available
var cookiesSaved = false;	// cookie data saved

function getCookieData(el) {
	var cookieStr = unescape(document.cookie);
	var n = cookieStr.indexOf(cookieTitle);
	cookieStr = cookieStr.substring(n,cookieStr.length);
	return extractCookieData(cookieStr,el+"@");
}

function extractCookieData(inStr,el) {
	var valStart = inStr.indexOf(el)+el.length;
	var val = inStr.substring(valStart,inStr.length);
	var valEnd = (val.indexOf("+") > 0) ? val.indexOf("+"): val.length;
	val = val.substring(0,valEnd);
	var valEnd = (val.indexOf(";") > 0) ? val.indexOf(";"): val.length;
	val = val.substring(0,valEnd);
	return val;
}


function setCookieData() {	//stores temporary data
	expDate = new Date();
	fixDate(expDate);
	expDate.setTime(expDate.getTime() + cookieLife*24*60*60*1000);
	var tempSep = "+";
	var tempEq = "@";
	var data = cookieTitle + "=";
	data += "Student_Name"+tempEq+cmi.core.student_name+tempSep;
	data += "Lesson_Status"+tempEq+cmi.core.lesson_status+tempSep;
	data += "Lesson_Location"+tempEq+cmi.core.lesson_location+tempSep;
	data += "Time"+tempEq+computeTime()+tempSep;
	data += "Score"+tempEq+cmi.core.score+tempSep;
	data += "; expires=" + expDate.toGMTString();
	document.cookie = data;
	cookiesSaved = true;
}

function fixDate(date) {	
	var base = new Date(0);
	var skew = base.getTime();
	if (skew > 0) { 
		date.setTime(date.getTime() - skew);
	}
}

function computeTime(){		//returns time in hh:mm:ss format spent in current session plus previous time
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

function validFormatTime(t){
	for (i=0; i < t.length; i++) {
		var chara = t.substring(i,1);
		if (isNaN(chara) || chara != ":") {
			t = "00:00:00";
			break; break;
		}
	}
	return t;
}

