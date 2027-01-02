package com.amadercompany.app;

import android.app.*;
import android.content.*;
import android.location.*;
import android.os.*;
import androidx.core.app.NotificationCompat;
import org.json.*;
import java.text.SimpleDateFormat;
import java.util.*;

public class RouteTrackingService extends Service {
 public static final String ACTION_START="com.amadercompany.app.START_ROUTE", ACTION_STOP="com.amadercompany.app.STOP_ROUTE";
 private static final String PREF="route_tracker_store", CHANNEL="route_tracking";
 private LocationManager manager; private LocationListener listener;
 private JSONArray points=new JSONArray(); private long startedAt=0; private String destination="";
 private static final int NOTIFICATION_ID=7341;
 @Override public void onCreate(){super.onCreate();manager=(LocationManager)getSystemService(LOCATION_SERVICE);createChannel();
  try{JSONObject saved=new JSONObject(readJson(this,"current"));startedAt=saved.optLong("startedAt",0);destination=saved.optString("destination","");JSONArray old=saved.optJSONArray("points");if(old!=null)points=old;}catch(Exception ignored){}
 }
 @Override public int onStartCommand(Intent intent,int flags,int startId){
  if(intent!=null&&ACTION_STOP.equals(intent.getAction())){finishTrack();stopForeground(true);stopSelf();return START_NOT_STICKY;}
  if(intent!=null){destination=intent.getStringExtra("destination");if(startedAt==0){startedAt=System.currentTimeMillis();points=new JSONArray();}}
  startForeground(NOTIFICATION_ID,notification("রুট রেকর্ড হচ্ছে • "+(destination==null?"":destination)));
  beginUpdates();return START_STICKY;
 }
 private void beginUpdates(){
  if(listener!=null)return;
  listener=new LocationListener(){public void onLocationChanged(Location l){
   try{JSONObject p=new JSONObject();p.put("lat",l.getLatitude());p.put("lon",l.getLongitude());p.put("time",l.getTime());p.put("accuracy",l.getAccuracy());points.put(p);save("current",trackJson(false));}catch(Exception ignored){}
  } public void onProviderEnabled(String p){} public void onProviderDisabled(String p){} public void onStatusChanged(String p,int s,Bundle b){}};
  try{
   if(checkSelfPermission("android.permission.ACCESS_FINE_LOCATION")!=android.content.pm.PackageManager.PERMISSION_GRANTED && checkSelfPermission("android.permission.ACCESS_COARSE_LOCATION")!=android.content.pm.PackageManager.PERMISSION_GRANTED)return;
   manager.requestLocationUpdates(LocationManager.GPS_PROVIDER,3000,5,listener);
   try{manager.requestLocationUpdates(LocationManager.NETWORK_PROVIDER,5000,10,listener);}catch(Exception ignored){}
  }catch(SecurityException ignored){}
 }
 private JSONObject trackJson(boolean completed)throws Exception{
  JSONObject o=new JSONObject();o.put("startedAt",startedAt);o.put("endedAt",completed?System.currentTimeMillis():JSONObject.NULL);o.put("destination",destination==null?"":destination);o.put("points",points);o.put("completed",completed);return o;
 }
 private void finishTrack(){
  try{
   if(listener!=null){manager.removeUpdates(listener);listener=null;}
   if(points.length()>0){JSONArray h=new JSONArray(readJson(this,"history"));h.put(trackJson(true));save("history",h);save("current",new JSONObject());}
   startedAt=0;points=new JSONArray();
  }catch(Exception ignored){}
 }
 private void save(String key,Object value){getSharedPreferences(PREF,MODE_PRIVATE).edit().putString(key,String.valueOf(value)).apply();}
 public static String readJson(Context c,String key){return c.getSharedPreferences(PREF,MODE_PRIVATE).getString(key,key.equals("history")?"[]":"{}");}
 private void createChannel(){if(Build.VERSION.SDK_INT>=26){NotificationChannel c=new NotificationChannel(CHANNEL,"রুট ট্র্যাকিং",NotificationManager.IMPORTANCE_LOW);((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(c);}}
 private Notification notification(String text){Intent stop=new Intent(this,RouteTrackingService.class);stop.setAction(ACTION_STOP);PendingIntent pi=PendingIntent.getService(this,2,stop,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);return new NotificationCompat.Builder(this,CHANNEL).setSmallIcon(android.R.drawable.ic_menu_mylocation).setContentTitle("আমাদের কোম্পানি").setContentText(text).setOngoing(true).addAction(android.R.drawable.ic_media_pause,"ট্র্যাকিং বন্ধ",pi).build();}
 @Override public void onDestroy(){if(listener!=null)manager.removeUpdates(listener);super.onDestroy();}
 @Override public android.os.IBinder onBind(Intent i){return null;}
}
