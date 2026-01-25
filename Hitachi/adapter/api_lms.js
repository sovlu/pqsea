//*****************************************************************************
// Copyright 2003,2004,2005 Hitachi Data Systems                              *
// Developed by Clifford Hopwood, Hitachi Data Systems                        *
//*****************************************************************************
// last revision 2005.11.08
//*****************************************************************************
// Controls:                                                                  *
//  -  api to lms                                                             *
//*****************************************************************************

// ******************* variables **************************

// ******************* Standard LMS API Calls **************************

function LMSInitialize(val) {
  if (traceMode) {
	procTrace += "LMSInitialize(" + val + ");";
  }
  if (!InitState && !FinishState && initialized) {
	InitState = true;
  }
  return InitState.toString();
}

function LMSFinish(val) {
  if (traceMode) {
	procTrace += "LMSFinish(" + val + ");";
  }
  if (InitState && !FinishState) {
	FinishState = true;
	if (isWBT) {
		if (!CommitState) {
			queuedProc = "LMSFinish";
			LMSCommit("");
		}
		else {
			outForm.command.value = "exitau";
			outForm.method = "POST";
			outForm.submit();
			stageClosed();
			currentProc = "LMSFinish";
			resend = maxResend;
			retries = maxRetries;
			setTimeout("waitComplete()",1000);
		}
	}
	else {
		stageClosed();
	}
  }
  return FinishState.toString();
}

function LMSGetValue(el) {
  if (traceMode) {
	procTrace += "LMSGetValue(" + el + ");";
  }
  if (eval("typeof " + el) != undefined) {
	eval("val = " + el);
  }
  else {
	val ="";
	alert(el + "undefined");
  }
  return val;
}

function LMSSetValue(el, val) {
  if (traceMode) {
	procTrace += "LMSSetValue(" + el + "," + val + ");";
  }
  var returnVal = false;
  if (eval("typeof " + el) != undefined) {
	eval(el + "= val");
 	CommitState = false;
	returnVal = true;
  }
  return returnVal.toString();
}

function LMSCommit(val) {
  if (traceMode) {
	procTrace += "LMSCommit(" + val + ");";
  }
  if (!CommitState) {
	 if (isWBT) { 
		inFrame.document.open();
		inFrame.document.close();
		outForm.command.value = "putparam";
		var data = "[core]";
		data += "\r\nlesson_location=" + cmi.core.lesson_location;
		data += "\r\nlesson_status=" + cmi.core.lesson_status;
		data += "\r\nscore=" + cmi.core.score;
		data += "\r\ntime=" + cmi.core.session_time;
		outForm.aicc_data.value = data;
		outForm.method = "POST";
		outForm.submit();
		CommitState = true;
		currentProc = "LMSCommit";
		resend = maxResend;
		retries = maxRetries;
		setTimeout("waitComplete()",1000);
	}
	else {
		document.cookie = "test";
		if (document.cookie.indexOf("test") != -1) {
			CommitState = true;
		}
	}
  }
  return CommitState.toString();
}

function LMSGetLastError(val) {
  if (traceMode) {
	procTrace += "LMSGetLastError(" + val + ");";
  }
  if (isWBT) {
	var lmsStr = inFrame.document.body.innerHTML.toLowerCase();
	if (lmsStr.indexOf("lesson_location=") < 0) {
		if (retries > 0) {
			retries--;
			setTimeout("pullLmsData()",1000);
		}
		else {
			val = "";
		}
	}
	else {
		val = extractLmsData(lmsStr,"error=");
  	}
  }
  else {
	val = "0";
  }
  return val;
}

function LMSGetErrorString(val) {
  if (traceMode) {
	procTrace += "LMSGetErrorString(" + val + ");";
  }
  if (isWBT) {
	var lmsStr = inFrame.document.body.innerHTML.toLowerCase();
	if (lmsStr.indexOf("lesson_location=") < 0) {
		if (retries > 0) {
			retries--;
			setTimeout("pullLmsData()",1000);
		}
		else {
			val = "";
		}
  	}
	else {
		val = extractLmsData(lmsStr,"error_text=");
  	}
  }
  else {
	val = "not supported";
  }
  return val;
}

function LMSGetDiagnostic(val) {
  if (traceMode) {
	procTrace += "LMSGetDiagnostic(" + val + ");";
  }
  return "not supported";
}


// ******************* sub functions **************************

function waitComplete() {
  var func = currentProc;
  var lmsStr = inFrame.document.body.innerHTML.toLowerCase();
  if (lmsStr.indexOf("lesson_location=") < 0) {
	if (retries-- > 0) {
		setTimeout("waitComplete()",1000);
	}
 	else {
		if (resend-- > 0) {
			retries = maxRetries;
			outForm.submit();
		}
		else {
			handleError(func,1,lmsStr);
		}
	}
  }
  if (queuedProc.length > 0) {
	currentProc = queuedProc;
	queuedProc = "";
	if (currentProc == LMSFinish) {
		setTimeout("LMSFinish()",3000);
	}
  }
}
