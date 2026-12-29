extends SceneTree

var display := Label.new()

func observe(row: String) -> void:
    display.text += "\n" + row
    print(row)

func _initialize() -> void:
    call_deferred("exercise")

func exercise() -> void:
    root.size = Vector2i(900, 510)
    RenderingServer.set_default_clear_color(Color("#18192c"))
    root.add_child(display)
    display.position = Vector2(28, 20)
    display.add_theme_font_size_override("font_size", 21)
    display.text = "Offline bug reports   /   Synthetic project   /   No network"
    var mode := OS.get_cmdline_user_args()[0]
    var count := BlaziumGames.saved_bug_report_count()
    observe("Initial queue %d     /     %s" % [count, mode])
    if mode == "fill":
        if count != 0:
            quit(1)
            return
        for index in 6:
            var reply := BlaziumGames.report_bug("Synthetic menu feedback number %d" % index, "0.1", "Linux", "x86_64", "", "1abe16e2-2946-43c5-bab1-bd84b568414d")
            if reply.get("pending", false):
                reply = await BlaziumGames.bug_report_finished
            count = BlaziumGames.saved_bug_report_count()
            print("attempt ", index + 1, " saved=", reply.get("saved"), " count=", count, " reason=", reply.get("not_saved_code", ""), " code=", reply.get("code", ""))
            observe("Report %d      saved %s      waiting %d      %s" % [index+1, str(reply.get("saved")), count, str(reply.get("not_saved_code", ""))])
            if count != mini(index + 1, 5) or bool(reply.get("saved", false)) != (index < 5):
                quit(2)
                return
            if index == 5 and reply.get("not_saved_code") != "too_many_saved":
                quit(3)
                return
        var ids := DirAccess.get_files_at("user://blazium_bug_reports")
        var memory := FileAccess.open("user://synthetic.txt", FileAccess.WRITE)
        memory.store_line("\n".join(ids))
        memory.close()
    else:
        await create_timer(2).timeout
        var original := FileAccess.get_file_as_string("user://synthetic.txt").strip_edges()
        var ids := DirAccess.get_files_at("user://blazium_bug_reports")
        if count != 5 or ids.size() != 5 or "\n".join(ids) != original:
            quit(4)
            return
        observe("same five report identifiers after restart")
        BlaziumGames.clear_saved_bug_reports()
        if BlaziumGames.saved_bug_report_count() != 0:
            quit(5)
            return
        observe("cleared the synthetic queue")
    observe("PASS " + mode)
    await process_frame
    await RenderingServer.frame_post_draw
    root.get_texture().get_image().save_png(OS.get_environment("HOME") + "/" + mode + ".png")
    quit(0)
