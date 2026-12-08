package mysteriousgame;

import java.lang.reflect.Array;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/* 轻量JSON读写：不依赖第三方库；通过反射保存/恢复player及其嵌套对象的所有非静态字段 */
public class savejson {

    public static String toJson(Object value) throws Exception {
        StringBuilder sb=new StringBuilder();
        write(value, sb, 0);
        return sb.toString();
    }

    private static void write(Object v, StringBuilder sb, int indent) throws Exception {
        if(v==null){
            sb.append("null");
            return;
        }
        if(v instanceof String){
            writeString((String)v, sb);
            return;
        }
        if(v instanceof Number || v instanceof Boolean){
            sb.append(v.toString());
            return;
        }
        if(v instanceof Map){
            Map<?,?> map=(Map<?,?>)v;
            sb.append("{");
            boolean first=true;
            for(Map.Entry<?,?> e: map.entrySet()){
                if(first){
                    sb.append("\n");
                    first=false;
                }
                else{
                    sb.append(",\n");
                }
                spaces(sb, indent+1);
                writeString(String.valueOf(e.getKey()), sb);
                sb.append(": ");
                write(e.getValue(), sb, indent+1);
            }
            if(!map.isEmpty()){
                sb.append("\n");
                spaces(sb, indent);
            }
            sb.append("}");
            return;
        }
        if(v instanceof List){
            List<?> list=(List<?>)v;
            sb.append("[");
            for(int i=0; i<list.size(); i++){
                if(i>0){
                    sb.append(", ");
                }
                write(list.get(i), sb, indent);
            }
            sb.append("]");
            return;
        }
        if(v.getClass().isArray()){
            sb.append("[");
            int n=Array.getLength(v);
            for(int i=0; i<n; i++){
                if(i>0){
                    sb.append(", ");
                }
                write(Array.get(v, i), sb, indent);
            }
            sb.append("]");
            return;
        }

        sb.append("{");
        Field[] fields=v.getClass().getDeclaredFields();
        boolean first=true;
        for(int i=0; i<fields.length; i++){
            Field f=fields[i];
            if(Modifier.isStatic(f.getModifiers()) || f.isSynthetic() || Modifier.isTransient(f.getModifiers())){
                continue;
            }
            f.setAccessible(true);
            if(first){
                sb.append("\n");
                first=false;
            }
            else{
                sb.append(",\n");
            }
            spaces(sb, indent+1);
            writeString(f.getName(), sb);
            sb.append(": ");
            write(f.get(v), sb, indent+1);
        }
        if(!first){
            sb.append("\n");
            spaces(sb, indent);
        }
        sb.append("}");
    }

    private static void spaces(StringBuilder sb, int n){
        for(int i=0; i<n; i++){
            sb.append("  ");
        }
    }

    private static void writeString(String s, StringBuilder sb){
        sb.append('"');
        for(int i=0; i<s.length(); i++){
            char c=s.charAt(i);
            switch(c){
                case '"':
                    sb.append("\\\"");
                    break;
                case '\\':
                    sb.append("\\\\");
                    break;
                case '\b':
                    sb.append("\\b");
                    break;
                case '\f':
                    sb.append("\\f");
                    break;
                case '\n':
                    sb.append("\\n");
                    break;
                case '\r':
                    sb.append("\\r");
                    break;
                case '\t':
                    sb.append("\\t");
                    break;
                default:
                    if(c<0x20){
                        sb.append(String.format("\\u%04x", (int)c));
                    }
                    else{
                        sb.append(c);
                    }
            }
        }
        sb.append('"');
    }

    public static Object parse(String text){
        Parser p=new Parser(text);
        Object v=p.value();
        p.skip();
        if(p.i<p.n){
            throw new RuntimeException("JSON trailing content at "+p.i);
        }
        return v;
    }

    private static class Parser {
        String s;
        int i;
        int n;

        Parser(String s){
            this.s=s;
            this.i=0;
            this.n=s.length();
        }

        void skip(){
            while(i<n && (s.charAt(i)==' ' || s.charAt(i)=='\n' || s.charAt(i)=='\r' || s.charAt(i)=='\t')){
                i++;
            }
        }

        char peek(){
            skip();
            if(i>=n){
                throw new RuntimeException("JSON unexpected end");
            }
            return s.charAt(i);
        }

        void expect(char c){
            if(peek()!=c){
                throw new RuntimeException("JSON expected "+c+" at "+i);
            }
            i++;
        }

        Object value(){
            char c=peek();
            if(c=='{'){
                return object();
            }
            if(c=='['){
                return array();
            }
            if(c=='"'){
                return string();
            }
            if(c=='t'){
                literal("true");
                return Boolean.TRUE;
            }
            if(c=='f'){
                literal("false");
                return Boolean.FALSE;
            }
            if(c=='n'){
                literal("null");
                return null;
            }
            return number();
        }

        void literal(String t){
            skip();
            if(!s.startsWith(t, i)){
                throw new RuntimeException("JSON literal at "+i);
            }
            i+=t.length();
        }

        Map<String,Object> object(){
            expect('{');
            LinkedHashMap<String,Object> map=new LinkedHashMap<String,Object>();
            skip();
            if(peek()=='}'){
                i++;
                return map;
            }
            while(true){
                skip();
                String key=string();
                expect(':');
                Object v=value();
                map.put(key, v);
                skip();
                char c=s.charAt(i);
                if(c==','){
                    i++;
                    continue;
                }
                if(c=='}'){
                    i++;
                    break;
                }
                throw new RuntimeException("JSON object at "+i);
            }
            return map;
        }

        List<Object> array(){
            expect('[');
            ArrayList<Object> list=new ArrayList<Object>();
            skip();
            if(peek()==']'){
                i++;
                return list;
            }
            while(true){
                list.add(value());
                skip();
                char c=s.charAt(i);
                if(c==','){
                    i++;
                    continue;
                }
                if(c==']'){
                    i++;
                    break;
                }
                throw new RuntimeException("JSON array at "+i);
            }
            return list;
        }

        String string(){
            expect('"');
            StringBuilder sb=new StringBuilder();
            while(true){
                if(i>=n){
                    throw new RuntimeException("JSON string end");
                }
                char c=s.charAt(i++);
                if(c=='"'){
                    break;
                }
                if(c=='\\'){
                    if(i>=n){
                        throw new RuntimeException("JSON escape end");
                    }
                    char e=s.charAt(i++);
                    switch(e){
                        case '"':
                            sb.append('"');
                            break;
                        case '\\':
                            sb.append('\\');
                            break;
                        case '/':
                            sb.append('/');
                            break;
                        case 'b':
                            sb.append('\b');
                            break;
                        case 'f':
                            sb.append('\f');
                            break;
                        case 'n':
                            sb.append('\n');
                            break;
                        case 'r':
                            sb.append('\r');
                            break;
                        case 't':
                            sb.append('\t');
                            break;
                        case 'u':
                            if(i+4>n){
                                throw new RuntimeException("JSON unicode");
                            }
                            int code=Integer.parseInt(s.substring(i, i+4), 16);
                            sb.append((char)code);
                            i+=4;
                            break;
                        default:
                            throw new RuntimeException("JSON escape "+e);
                    }
                }
                else{
                    sb.append(c);
                }
            }
            return sb.toString();
        }

        Object number(){
            skip();
            int start=i;
            if(i<n && (s.charAt(i)=='-' || s.charAt(i)=='+')){
                i++;
            }
            while(i<n && Character.isDigit(s.charAt(i))){
                i++;
            }
            if(i<n && s.charAt(i)=='.'){
                i++;
                while(i<n && Character.isDigit(s.charAt(i))){
                    i++;
                }
            }
            if(i<n && (s.charAt(i)=='e' || s.charAt(i)=='E')){
                i++;
                if(i<n && (s.charAt(i)=='-' || s.charAt(i)=='+')){
                    i++;
                }
                while(i<n && Character.isDigit(s.charAt(i))){
                    i++;
                }
            }
            if(i==start){
                throw new RuntimeException("JSON number at "+i);
            }
            return Double.valueOf(s.substring(start, i));
        }
    }

    public static Object fromJson(Object json, Class<?> type) throws Exception {
        return read(json, type, null);
    }

    private static Object read(Object json, Class<?> type, Type generic) throws Exception {
        if(json==null){
            return null;
        }
        if(type==String.class){
            return (String)json;
        }
        if(type==int.class || type==Integer.class){
            return ((Number)json).intValue();
        }
        if(type==double.class || type==Double.class){
            return ((Number)json).doubleValue();
        }
        if(type==boolean.class || type==Boolean.class){
            return (Boolean)json;
        }
        if(type==long.class || type==Long.class){
            return ((Number)json).longValue();
        }
        if(type==float.class || type==Float.class){
            return ((Number)json).floatValue();
        }
        if(type==short.class || type==Short.class){
            return ((Number)json).shortValue();
        }
        if(type==byte.class || type==Byte.class){
            return ((Number)json).byteValue();
        }
        if(type.isArray()){
            List<?> list=(List<?>)json;
            Class<?> comp=type.getComponentType();
            Object arr=Array.newInstance(comp, list.size());
            for(int i=0; i<list.size(); i++){
                Array.set(arr, i, read(list.get(i), comp, null));
            }
            return arr;
        }
        if(List.class.isAssignableFrom(type)){
            List<?> list=(List<?>)json;
            Type elemType=Object.class;
            if(generic instanceof ParameterizedType){
                elemType=((ParameterizedType)generic).getActualTypeArguments()[0];
            }
            Class<?> elemClass=Object.class;
            if(elemType instanceof Class){
                elemClass=(Class<?>)elemType;
            }
            else if(elemType instanceof ParameterizedType){
                elemClass=(Class<?>)((ParameterizedType)elemType).getRawType();
            }
            ArrayList<Object> result=new ArrayList<Object>();
            for(int i=0; i<list.size(); i++){
                result.add(read(list.get(i), elemClass, elemType));
            }
            return result;
        }
        if(json instanceof Map){
            return readobject((Map<?,?>)json, type);
        }
        return json;
    }

    private static Object readobject(Map<?,?> map, Class<?> type) throws Exception {
        Object obj=type.getDeclaredConstructor().newInstance();
        Field[] fields=type.getDeclaredFields();
        for(int i=0; i<fields.length; i++){
            Field f=fields[i];
            if(Modifier.isStatic(f.getModifiers()) || f.isSynthetic() || Modifier.isTransient(f.getModifiers())){
                continue;
            }
            if(!map.containsKey(f.getName())){
                continue;
            }
            f.setAccessible(true);
            Object v=read(map.get(f.getName()), f.getType(), f.getGenericType());
            f.set(obj, v);
        }
        return obj;
    }
}
