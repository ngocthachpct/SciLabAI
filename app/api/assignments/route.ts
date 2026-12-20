import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { hasTeacherRole } from "@/lib/teacherAccess";

export const runtime = "nodejs";
const CreateSchema = z.object({ lessonId: z.string().min(1).max(40), title: z.string().trim().min(1).max(100), prompt: z.string().trim().min(1).max(1000) });
const SubmitSchema = z.object({ assignmentId: z.string().uuid(), answer: z.string().trim().min(1).max(5000) });
const GradeSchema = z.object({ submissionId: z.number().int().positive(), score: z.number().int().min(0).max(100), feedback: z.string().max(1000) });
export async function POST(req: NextRequest) {
 const { userId } = await auth(); if (!userId) return NextResponse.json({error:"unauthorized"},{status:401});
 const db=getDb(); if(!db) return NextResponse.json({error:"no_database"},{status:503});
 let body: unknown; try{body=await req.json()}catch{return NextResponse.json({error:"bad_json"},{status:400})}
 const create=CreateSchema.safeParse(body);
 if(create.success){if(!(await hasTeacherRole()))return NextResponse.json({error:"teacher_required"},{status:403});const id=crypto.randomUUID(); await db`INSERT INTO study_assignments(id,owner_user_id,lesson_id,title,prompt) VALUES(${id},${userId},${create.data.lessonId},${create.data.title},${create.data.prompt})`;return NextResponse.json({id});}
 const grade=GradeSchema.safeParse(body);if(grade.success){if(!(await hasTeacherRole()))return NextResponse.json({error:"teacher_required"},{status:403});const rows=await db`UPDATE assignment_submissions s SET score=${grade.data.score},feedback=${grade.data.feedback} FROM study_assignments a WHERE s.id=${grade.data.submissionId} AND a.id=s.assignment_id AND a.owner_user_id=${userId} RETURNING s.id` as unknown as Record<string,unknown>[];if(!rows.length)return NextResponse.json({error:"not_found"},{status:404});return NextResponse.json({ok:true});}
 const submit=SubmitSchema.safeParse(body); if(!submit.success)return NextResponse.json({error:"bad_input"},{status:400});
 const exists=await db`SELECT id FROM study_assignments WHERE id=${submit.data.assignmentId}` as unknown as Record<string, unknown>[]; if(!exists.length)return NextResponse.json({error:"not_found"},{status:404});
 await db`INSERT INTO assignment_submissions(assignment_id,student_user_id,answer) VALUES(${submit.data.assignmentId},${userId},${submit.data.answer}) ON CONFLICT(assignment_id,student_user_id) DO UPDATE SET answer=EXCLUDED.answer,submitted_at=NOW()`;
 return NextResponse.json({ok:true});
}
export async function GET(req: NextRequest){const {userId}=await auth();if(!userId)return NextResponse.json({error:"unauthorized"},{status:401});const db=getDb();if(!db)return NextResponse.json({error:"no_database"},{status:503});const id=req.nextUrl.searchParams.get("id");if(id){const own=await db`SELECT id,title,lesson_id,prompt FROM study_assignments WHERE id=${id} AND owner_user_id=${userId}` as unknown as Record<string,unknown>[];if(own.length){if(!(await hasTeacherRole()))return NextResponse.json({error:"teacher_required"},{status:403});const submissions=await db`SELECT id,student_user_id,answer,score,feedback,submitted_at FROM assignment_submissions WHERE assignment_id=${id} ORDER BY submitted_at DESC`;return NextResponse.json({assignment:own[0],submissions});}const pub=await db`SELECT id,title,lesson_id,prompt FROM study_assignments WHERE id=${id}` as unknown as Record<string,unknown>[];if(!pub.length)return NextResponse.json({error:"not_found"},{status:404});const mine=await db`SELECT score,feedback,submitted_at FROM assignment_submissions WHERE assignment_id=${id} AND student_user_id=${userId}` as unknown as Record<string,unknown>[];return NextResponse.json({assignment:pub[0],submission:mine[0]??null});}if(!(await hasTeacherRole()))return NextResponse.json({error:"teacher_required"},{status:403});const rows=await db`SELECT id,title,lesson_id,prompt,created_at FROM study_assignments WHERE owner_user_id=${userId} ORDER BY created_at DESC`;return NextResponse.json({assignments:rows});}
