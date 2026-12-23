#include <stddef.h>
#include <dlfcn.h>
typedef void PyObject; typedef PyObject*(*F)(void);
extern int Py_IsInitialized(void); extern PyObject* PyImport_GetModuleDict(void); extern int PyDict_SetItemString(PyObject*,const char*,PyObject*); extern PyObject* PyImport_AddModule(const char*); extern void PyErr_Print(void); extern int PyGILState_Ensure(void); extern void PyGILState_Release(int);
int PyImport_AppendInittab(const char*n,F f){ if(!Py_IsInitialized()){ int(*r)(const char*,F)=dlsym(RTLD_NEXT,"PyImport_AppendInittab"); return r(n,f);} int g=PyGILState_Ensure(); PyObject*m=f(); if(m) PyDict_SetItemString(PyImport_GetModuleDict(),n,m); else PyErr_Print(); PyGILState_Release(g); return m?0:-1; }
