package com.amadercompany.app;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import androidx.core.content.ContextCompat;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import org.json.JSONArray;
import org.json.JSONObject;

@CapacitorPlugin(name = "RouteTracker", permissions = {
 @Permission(alias = "location", strings = {Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION})
})
public class RouteTrackerPlugin extends Plugin {
 @PluginMethod public void startTracking(PluginCall call) {
  if (getPermissionState("location") != PermissionState.GRANTED) {
   requestPermissionForAlias("location", call, "locationPermissionCallback"); return;
  }
  startService(call);
 }
 @PermissionCallback private void locationPermissionCallback(PluginCall call) {
  if (getPermissionState("location") == PermissionState.GRANTED) startService(call);
  else call.reject("লোকেশন অনুমতি ছাড়া রুট ট্র্যাকিং চালু হবে না");
 }
 private void startService(PluginCall call) {
  String destination=call.getString("destination", "");
  Intent i=new Intent(getContext(), RouteTrackingService.class);
  i.setAction(RouteTrackingService.ACTION_START); i.putExtra("destination", destination);
  ContextCompat.startForegroundService(getContext(),i);
  call.resolve(new JSObject().put("started",true));
 }
 @PluginMethod public void stopTracking(PluginCall call) {
  Intent i=new Intent(getContext(),RouteTrackingService.class); i.setAction(RouteTrackingService.ACTION_STOP);
  getContext().startService(i); call.resolve(new JSObject().put("stopped",true));
 }
 @PluginMethod public void getCurrentTrack(PluginCall call) {
  call.resolve(new JSObject().put("track",RouteTrackingService.readJson(getContext(),"current")));
 }
 @PluginMethod public void getHistory(PluginCall call) {
  call.resolve(new JSObject().put("history",RouteTrackingService.readJson(getContext(),"history")));
 }
}
