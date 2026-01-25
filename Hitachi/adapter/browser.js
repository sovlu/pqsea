//*****************************************************************************
// Copyright 2003, Hitachi Data Systems                                       *
// Developed by Clifford Hopwood, Hitachi Data Systems                        *
//*****************************************************************************
// last revision 2005.12.20
//*****************************************************************************
// Controls:                                                                  *
//  - browser compatibity issues                                              *
//*****************************************************************************

var ie4 = (document.all && !document.getElementById) ? true : false;
var ie5 = (document.all && document.getElementById) ? true : false;
var ns4 = (document.layers) ? true : false;
var ns6 = (document.getElementById && !document.all) ? true : false;

function getReal(tid,frm) {		//return real layer id 
  if (frm) {
	(ns4) ? realLyr = eval (frm + ".document.tid") : void(0) ;
	(ie5 || ns6 ) ? realLyr = eval (frm + ".document.getElementById( tid )") : void(0) ;
	(ie4) ? realLyr = eval (frm + ".document.all[ tid ]") : void(0) ;
  }
  else {
	(ns4) ? realLyr = document.tid : void(0) ;
        (ns6) ? realLyr = document.getElementById( tid ) : void(0) ;;
	(ie5) ? realLyr = document.getElementById( tid ) : void(0) ;
	(ie4) ? realLyr = document.all[ tid ] : void(0) ;
  }
  return realLyr;
}

// ********************* mouse events **************************

function setMouseOver(id,doWhat,frm) {
  if (ns4) { getReal(id,frm).captureEvents(Event.MOUSEOVER); }
  getReal(id,frm).onmouseover = eval(doWhat);
}
  
function setMouseOut(id,doWhat,frm) {
  if (ns4) { getReal(id,frm).captureEvents(Event.MOUSEOUT); }
  getReal(id,frm).onmouseout = eval(doWhat);
}

function setMouseDown(id,doWhat,frm) {
  (ns4) ? getReal(id,frm).captureEvents(Event.MOUSEDOWN) : void(0) ;
  getReal(id,frm).onmousedown = eval(doWhat);
}

function setMouseUp(id,doWhat) {
  (ns4) ? getReal(id,frm).captureEvents(Event.MOUSEUP) : void(0) ;
  getReal(id,frm).onmouseup = eval(doWhat);
}

function setMouseMove() {
  (ns4) ? document.captureEvents(Event.MOUSEMOVE) : void(0) ;
  document.onmousemove = whereMouse;
}

function whereMouse(evnt) {
  if (ns4) { mx = evnt.pageX; my = evnt.pageY ; }
  else if (ie4) { mx = event.clientX; my = event.clientY ; }
}

function noRClicks(frm) {
  if (ns4){
    frm.document.captureEvents(Event.MOUSEDOWN);
  }
  frm.document.onmousedown=catchClicks;
  frm.document.oncontextmenu=new Function("return false");
}

function catchClicks(e){
  if(!e) {
	e = window.event;
  }
  if (e != null) {
	if (e.which==2||e.which==3){
	    return false;
	}
  }
}

// ********************layer functions**************************

function getColor(id,frm) {
  if (ns4) { var color = getReal(id,frm).bgColor; } 
  else if (ie4 || ie5 || ns6) { color = getReal(id,frm).style.backgroundColor; }
  return color;
}

function getVisible(id,frm) {
  if (ns4) { var VisState = (getReal(id,frm).visibility == "show") ? true : false; }
  else if (ie4 || ie5 || ns6) { var VisState = (getReal(id,frm).style.visibility == "visible") ? true : false; }
  return VisState;
}

function getPos(id,frm) {
  if (ns4) { startY = getReal(id,frm).top; startX = getReal(id,frm).left; }
  else if (ns6) { startY = getReal(id,frm).style.top; startX = getReal(id,frm).style.left; }
  else if (ie4 || ie5) { startY = getReal(id,frm).style.top; startX = getReal(id,frm).style.left; }
  return startY , startX;
}

function getHieght(id,frm) {
  if (ns4) { hieght = getReal(id,frm).hieght; }
  else if (ns6) { hieght = getReal(id,frm).style.hieght; }
  else if (ie4 || ie5) { hieght = getReal(id,frm).style.hieght; }
  return hieght;
}

function changeImg(id,imgId,imgRef,frm) {
  lyr = getReal(id,frm);
  if (ns4) { getReal(id,frm).document.images[imgId].src = eval( imgRef + ".src"); }
  else if (ie4 || ie5 || ns6) {
	if (frm) { 
		thisDoc = eval (frm + ".document");
		thisDoc.images[imgId].src = eval( imgRef + ".src");
	}
	else { 
		document.images[imgId].src = eval( imgRef + ".src"); 
	}
  }
}

function setObjDsp(id,mode,frm) {
  if (ns4) { getReal(id,frm).document.style.display = mode; }
  else if (ie4) { getReal(id,frm).style.display = mode; }
  else if (ie5 || ns6) { getReal(id,frm).style.display = mode; }

}


function setObjBG(id,color,frm) {
  if (ns4) { getReal(id,frm).document.bgColor = color; }
  else if (ie4 || ns6) { getReal(id,frm).style.backgroundColor = color; }
  else if (ie5) { getReal(id,frm).style.background = color; }
}

function setObjMouse(id,cursorStyle,frm) {
  cursorStyle = (ns6 && cursorStyle == "hand") ? "pointer" : cursorStyle;
  if (ie5 || ns6) { getReal(id,frm).style.cursor = cursorStyle; }
}

function setBGColor(id,color,frm) {
  if (ns4) { getReal(id,frm).document.bgColor = color; }
  else if (ie4 || ie5 || ns6) {getReal(id,frm).style.backgroundColor = color; }
}

function setBGImage(id,imgFile,frm) {
  if (ns4) { getReal(id,frm).background.src = imgFile; }
  else if (ie4 || ie5 || ns6) { getReal(id,frm).style.backgroundImage = "url(" + imgFile + ")"; }
}

function hide(id,frm) {
  if (ns4) { getReal(id,frm).visibility = "hide"; }
  else if (ie4 || ie5 || ns6) { getReal(id,frm).style.visibility = "hidden"; }
}

function show(id,frm) {
  if (ns4) { getReal(id,frm).visibility = "show"; }
  else if (ie4 || ie5 || ns6) { getReal(id,frm).style.visibility = "visible"; }
}

function posLayer(id,startX,startY,frm) {
  if (ns4) { getReal(id,frm).top = startY; getReal(id,frm).left = startX; }
  else if (ns6) { getReal(id,frm).style.top = startY + "px"; getReal(id,frm).style.left = startX + "px"; }
  else if (ie4 || ie5) { getReal(id,frm).style.top = startY; getReal(id,frm).style.left = startX; }
}

function sizeLayer(id,lengthX,lengthY,frm) {
  if (ns4) { getReal(id,frm).width = lengthX; getReal(id,frm).height = lengthY; getReal(id,frm).clip }
  else if (ie4 || ie5 || ns6) { getReal(id,frm).style.width=lengthX; getReal(id,frm).style.height=lengthY; }
}

function writeLayer(id,text,frm) {
  lyr = getReal(id,frm);
  if (ns4) {
   lyr.document.open();
   lyr.document.write(text);
   lyr.document.close();
  }
  else if (ns6) {
   lyr.innerHTML = text;
  }
  else if (ie4 || ie5) {
   lyr.innerHTML = text;
  }
}

function documentWrite(doc,text) {
  if (ns4 || ns6) {
   eval (doc + ".open()");
   eval (doc + ".write(text)");
   eval (doc + ".close()");
  }
  else if (ie4 || ie5) {
   eval (doc + ".write(text)");
  }
}

function addEl(eTag,eId,eAttr,eAttrVal,eFrame) {	//adds elements with attributes to a frame
  var doc = eval(eFrame + ".document");
  if(ns6){
	var newEl = doc.createElement(eTag);
	newEl.id = eId;
	newEl.setAttribute(eAttr,eAttrVal);
	doc.documentElement.lastChild.appendChild(newEl);
  }
  else if (ie5) {
	newTag = "<" + eTag + " id='" + eId + "' " + eAttr + "='" + eAttrVal + "'>" + "</" + eTag + ">";
	doc.write(newTag);
  }
}

function modEl(eId,eAttr,eAttrVal,eFrame) {
	lyr = getReal(eId,eFrame);
	lyr.setAttribute(eAttr,eAttrVal);
}
